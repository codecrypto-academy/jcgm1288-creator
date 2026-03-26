"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { useWalletModal } from '@solana/wallet-adapter-react-ui';
import { useAnchorProgram } from '../hooks/useAnchorProgram';
import { PublicKey } from '@solana/web3.js';

// We map Solana roles to strings matching the old UI or the new TFM requirement
export type User = {
    userAddress: string;
    role: string;
    status: string;
    name: string;
};

type ActorState = {
    address?: string;
    user?: User | null;
    userRole?: any;
    isAdmin: boolean;
    isInitialized: boolean;
    isProtocolInitialized: boolean;
    connect: () => Promise<void>;
    disconnect: () => void;
    refetchUser: () => Promise<void>;
};

const ActorContext = createContext<ActorState | undefined>(undefined);

export function ActorProvider({ children }: { children: React.ReactNode }) {
    const { publicKey, disconnect: disconnectWallet } = useWallet();
    const { setVisible } = useWalletModal();
    const { program } = useAnchorProgram();
    const router = useRouter();
    const prevPublicKey = useRef<string | null>(null);

    const [address, setAddress] = useState<string | undefined>();
    const [user, setUser] = useState<User | null>(null);
    const [userRole, setUserRole] = useState<any>();
    const [isAdmin, setIsAdmin] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [isProtocolInitialized, setIsProtocolInitialized] = useState(false);

    const refetchUser = useCallback(async () => {
        if (!publicKey || !program) {
            setUser(null);
            setIsAdmin(false);
            return;
        }

        try {
            // Check if the user is the Admin (Authority in ProgramConfig)
            const [configPda] = PublicKey.findProgramAddressSync(
                [Buffer.from("config")],
                program.programId
            );

            try {
                const configAccount = await program.account.programConfig.fetch(configPda);
                setIsProtocolInitialized(true);
                if (configAccount.authority.toBase58() === publicKey.toBase58()) {
                    setIsAdmin(true);
                    setUser(null);
                    return;
                } else {
                    setIsAdmin(false);
                }
            } catch (e) {
                // Program config might not be initialized yet
                console.warn("Config not found", e);
                setIsProtocolInitialized(false);
                setIsAdmin(false);
            }

            // Fetch the Actor PDA for this wallet
            const [actorPda] = PublicKey.findProgramAddressSync(
                [Buffer.from("actor"), publicKey.toBuffer()],
                program.programId
            );

            let actorAccount;
            try {
                actorAccount = await program.account.actor.fetch(actorPda);
            } catch (err: any) {
                if (err.message && err.message.includes('Account does not exist')) {
                    // Es totalmente normal, significa que el usuario no se ha registrado todavía.
                    console.log(`ℹ️ La billetera ${publicKey.toBase58()} aún no se registra como Actor.`);
                } else {
                    console.error("Failed to fetch actor:", err);
                }
                setUser(null);
                return;
            }

            // Map the Solana Enum to a String for the UI
            let roleName = "Unknown";
            if (actorAccount.role.dairyFarmer) roleName = "DairyFarmer";
            else if (actorAccount.role.transporter) roleName = "Transporter";
            else if (actorAccount.role.uhtProcessor) roleName = "UhtProcessor";
            else if (actorAccount.role.qualityLab) roleName = "QualityLab";
            else if (actorAccount.role.distributor) roleName = "Distributor";
            else if (actorAccount.role.authority) roleName = "Authority";

            setUser({
                userAddress: publicKey.toBase58(),
                role: roleName,
                status: actorAccount.isActive ? 'Approved' : 'Pending',
                name: actorAccount.name,
            });
            setUserRole(actorAccount.role);

            try {
                // El usuario pidió "saber todas las cuentas, eso nada más".
                // Buscamos absolutamente todas las cuentas creadas bajo este Smart Contract:
                const allConfig = await program.account.programConfig.all();
                const allActors = await program.account.actor.all();
                const allBatches = await program.account.milkBatch.all();
                const allEvents = await program.account.telemetryEvent.all();
                const allCertificates = await program.account.certificate.all();

                console.log("=== TODAS LAS CUENTAS DEL SMART CONTRACT ===");
                console.log({
                    ProgramConfig: allConfig,
                    Actors: allActors,
                    MilkBatches: allBatches,
                    TelemetryEvents: allEvents,
                    Certificates: allCertificates
                });
            } catch (e) {
                console.warn("Error leyendo cuentas globales:", e);
            }

        } catch (error) {
            // console.error("Error global en refetchUser:", error); 
            // Silenciado para que no salga la pantalla roja molesta en Next.js
            setUser(null);
        }
    }, [publicKey, program]);

    // Recurring console.log implementation
    useEffect(() => {
        if (!program) return;

        const intervalId = setInterval(async () => {
            try {
                const allActors = await program.account.actor.all();
                console.log(`\n=== POLLING RECURRENTE: Total de Usuarios (Actors): ${allActors.length} ===`);
                allActors.forEach(actorDoc => {
                    const pub = actorDoc.publicKey.toBase58();
                    const acc = actorDoc.account;

                    let roleName = "Unknown";
                    if (acc.role.dairyFarmer) roleName = "DairyFarmer";
                    else if (acc.role.transporter) roleName = "Transporter";
                    else if (acc.role.uhtProcessor) roleName = "UhtProcessor";
                    else if (acc.role.qualityLab) roleName = "QualityLab";
                    else if (acc.role.distributor) roleName = "Distributor";
                    else if (acc.role.authority) roleName = "Authority";

                    console.log(`Usuario [${pub}]:`, {
                        name: acc.name,
                        role: roleName,
                        isActive: acc.isActive
                    });
                });
            } catch (e) {
                console.warn("Polling fallido:", e);
            }
        }, 5000);

        return () => clearInterval(intervalId);
    }, [program]);

    // Actualiza al usuario cuando cambia la clave pública o el programa.
    useEffect(() => {
        const currentPubkeyStr = publicKey?.toBase58() || null;

        // Si cambiamos explícitamente de cuenta y no es la primera carga (prevPublicKey !== null)
        if (prevPublicKey.current !== null && prevPublicKey.current !== currentPubkeyStr) {
            // Reset state immediately on account change to prevent stale UI
            setIsInitialized(false);
            setUser(null);
            setIsAdmin(false);
            setUserRole(undefined);

            // Redirect to home
            router.push('/');
        }
        prevPublicKey.current = currentPubkeyStr;

        if (publicKey && program) {
            setAddress(publicKey.toBase58());
            refetchUser().finally(() => setIsInitialized(true));
        } else if (publicKey && !program) {
            // Ignoramos el primer milisegundo en el que publicKey existe pero program
            // aún no se ha instanciado. El efecto se disparará en el próximo render.
        } else if (!publicKey) {
            setAddress(undefined);
            setUser(null);
            setIsAdmin(false);
            setUserRole(undefined);
            setIsInitialized(true);
        }
    }, [publicKey, program, refetchUser, router]);

    const connect = async () => {
        setVisible(true);
    };

    const disconnect = () => {
        disconnectWallet();
    };

    return (
        <ActorContext.Provider value={{
            address, user, userRole, isAdmin, isInitialized, isProtocolInitialized, connect, disconnect, refetchUser
        }}>
            {children}
        </ActorContext.Provider>
    );
}

export function useActor() {
    const ctx = useContext(ActorContext);
    if (!ctx) throw new Error("useActor must be used within ActorProvider");
    return ctx;
}
