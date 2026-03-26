import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { Sc } from "../target/types/sc";
import { expect } from "chai";

describe("Trazabilidad Alimentaria SC (Leche)", () => {
  // Proveedor y Programa
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.sc as Program<Sc>;

  // Keypairs de los actores
  const admin = provider.wallet;
  const farmer = anchor.web3.Keypair.generate();
  const transporter = anchor.web3.Keypair.generate();
  const uhtProcessor = anchor.web3.Keypair.generate();
  const lab = anchor.web3.Keypair.generate();

  // PDAs
  const [configPda] = anchor.web3.PublicKey.findProgramAddressSync(
    [Buffer.from("config")],
    program.programId
  );

  // Enum Helpers
  const ActorRole = {
    dairyFarmer: { dairyFarmer: {} },
    transporter: { transporter: {} },
    uhtProcessor: { uhtProcessor: {} },
    qualityLab: { qualityLab: {} },
    distributor: { distributor: {} },
    authority: { authority: {} },
  };

  it("0. Prepara balances para los actores", async () => {
    // Airdrop de SOL a todos los actores para pagar transacciones
    const airdropSig1 = await provider.connection.requestAirdrop(farmer.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    const airdropSig2 = await provider.connection.requestAirdrop(transporter.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    const airdropSig3 = await provider.connection.requestAirdrop(uhtProcessor.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    const airdropSig4 = await provider.connection.requestAirdrop(lab.publicKey, 10 * anchor.web3.LAMPORTS_PER_SOL);
    
    await provider.connection.confirmTransaction(airdropSig1);
    await provider.connection.confirmTransaction(airdropSig2);
    await provider.connection.confirmTransaction(airdropSig3);
    await provider.connection.confirmTransaction(airdropSig4);
  });

  it("1. Inicializa el ProgramConfig", async () => {
    await program.methods
      .initialize()
      .accounts({
        programConfig: configPda,
        authority: admin.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      })
      .rpc();

    const configAccount = await program.account.programConfig.fetch(configPda);
    expect(configAccount.nextBatchId.toNumber()).to.equal(1);
    expect(configAccount.nextCertificateId.toNumber()).to.equal(1);
  });

  it("2. Registra y Aprueba Actores", async () => {
    // ── Farmer ──
    const [farmerPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), farmer.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .registerActor("Granja Feliz", ActorRole.dairyFarmer)
      .accounts({
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([farmer])
      .rpc();
    await program.methods.approveActor().accounts({
      programConfig: configPda,
      actorAccount: farmerPda,
      authority: admin.publicKey,
    }).rpc();

    // ── Transporter ──
    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .registerActor("Transportes Rápidos", ActorRole.transporter)
      .accounts({
        actorAccount: transporterPda,
        wallet: transporter.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([transporter])
      .rpc();
    await program.methods.approveActor().accounts({
      programConfig: configPda,
      actorAccount: transporterPda,
      authority: admin.publicKey,
    }).rpc();

    // ── UHT Processor ──
    const [uhtPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), uhtProcessor.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .registerActor("Lácteos Central", ActorRole.uhtProcessor)
      .accounts({
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([uhtProcessor])
      .rpc();
    await program.methods.approveActor().accounts({
      programConfig: configPda,
      actorAccount: uhtPda,
      authority: admin.publicKey,
    }).rpc();

    // ── Lab ──
    const [labPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), lab.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .registerActor("Lab Certificado", ActorRole.qualityLab)
      .accounts({
        actorAccount: labPda,
        wallet: lab.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([lab])
      .rpc();
    await program.methods.approveActor().accounts({
      programConfig: configPda,
      actorAccount: labPda,
      authority: admin.publicKey,
    }).rpc();

    const farmerAccount = await program.account.actor.fetch(farmerPda);
    expect(farmerAccount.name).to.equal("Granja Feliz");
    expect(farmerAccount.isActive).to.be.true;
  });

  it("3. Transfiere custodia, registra telemetría y alerta de temperatura", async () => {
    // Falta crear el lote primero para este test
    // Usaremos el farmer creado en el test anterior
    const [farmerPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), farmer.publicKey.toBuffer()],
      program.programId
    );

    // M3: Crear lote
    // Necesitamos el siguiente ID de batch
    const configAccount = await program.account.programConfig.fetch(configPda);
    const nextBatchId = configAccount.nextBatchId.toNumber();

    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        farmer.publicKey.toBuffer(),
        new anchor.BN(nextBatchId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    await program.methods
      .createMilkBatch(
        "Granja Feliz", // farm_name
        new anchor.BN(1000), // volume_liters
        4, // fat_percentage
        2 // creation_temp_celsius
      )
      .accounts({
        programConfig: configPda,
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([farmer])
      .rpc();

    let batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.id.toNumber()).to.equal(1);
    expect(batchAccount.status.rawMilkStored).to.not.be.undefined;

    // Transferir custodia al transportista — ahora requiere actor_account
    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .transferCustody(transporter.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
      } as any)
      .signers([farmer])
      .rpc();

    // Registrar Telemetría (Alerta: Temperatura > 4)
    const [telemetryPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("telemetry"),
        batchAccount.id.toArrayLike(Buffer, "le", 8),
        new anchor.BN(0).toArrayLike(Buffer, "le", 4), // event_count es 0
      ],
      program.programId
    );

    await program.methods
      .recordTelemetry("Lat: 4.5, Lon: -75.2", 6) // temp: 6 grados (alerta)
      .accounts({
        telemetryEvent: telemetryPda,
        milkBatch: batchPda,
        actorAccount: transporterPda,
        wallet: transporter.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([transporter])
      .rpc();

    const telemetryAccount = await program.account.telemetryEvent.fetch(telemetryPda);
    expect(telemetryAccount.isAlert).to.be.true;
    
    batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.currentOwner.toString()).to.equal(transporter.publicKey.toString());
    expect(batchAccount.status.inTransit).to.not.be.undefined;
    expect(batchAccount.eventCount).to.equal(1);
  });

  it("4. Recibe en Planta y Emite Certificado", async () => {
    // Para simplificar, asumimos que estamos en el batch 1
    const batchId = new anchor.BN(1);
    
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        farmer.publicKey.toBuffer(),
        batchId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    const [uhtPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), uhtProcessor.publicKey.toBuffer()],
      program.programId
    );
    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );

    // Transportista transfiere a Planta
    await program.methods
      .transferCustody(uhtProcessor.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: transporterPda,
        wallet: transporter.publicKey,
      } as any)
      .signers([transporter])
      .rpc();

    // Planta recibe
    await program.methods
      .receiveAtPlant()
      .accounts({
        milkBatch: batchPda,
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
      } as any)
      .signers([uhtProcessor])
      .rpc();

    let batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.status.plantReceived).to.not.be.undefined;

    // Lab sube resultados aprobados
    const [labPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), lab.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .uploadLabResults("QmHashLabAprobado", true)
      .accounts({
        milkBatch: batchPda,
        actorAccount: labPda,
        wallet: lab.publicKey,
      } as any)
      .signers([lab])
      .rpc();

    batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.status.labTested).to.not.be.undefined;

    // Emitir Certificado
    const configAccount = await program.account.programConfig.fetch(configPda);
    const expectedCertId = configAccount.nextCertificateId.toNumber();
    const [certPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("certificate"),
        batchId.toArrayLike(Buffer, "le", 8),
        new anchor.BN(expectedCertId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    await program.methods
      .issueCertificate(
        "Certificado Sanitario Libre de Inhibidores",
        "QmHashIPFSFalso12345",
        new anchor.BN(0)
      )
      .accounts({
        programConfig: configPda,
        milkBatch: batchPda,
        certificate: certPda,
        actorAccount: labPda,
        wallet: lab.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([lab])
      .rpc();

    const certAccount = await program.account.certificate.fetch(certPda);
    expect(certAccount.documentHash).to.equal("QmHashIPFSFalso12345");
    expect(certAccount.status.valid).to.not.be.undefined;

    batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.certificateCount).to.equal(1);
  });

  // ─── TESTS DE ERROR ───────────────────────────────────────────────────────

  it("5. Error: un Transporter no puede crear un lote de leche", async () => {
    const configAccount = await program.account.programConfig.fetch(configPda);
    const nextBatchId = configAccount.nextBatchId.toNumber();

    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        transporter.publicKey.toBuffer(),
        new anchor.BN(nextBatchId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    try {
      await program.methods
        .createMilkBatch("Granja Falsa", new anchor.BN(500), 3, 2)
        .accounts({
          programConfig: configPda,
          milkBatch: batchPda,
          actorAccount: transporterPda,
          wallet: transporter.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([transporter])
        .rpc();
      throw new Error("Debería haber fallado");
    } catch (err: any) {
      expect(err.error?.errorCode?.code ?? err.message).to.include("Unauthorized");
    }
  });

  it("6. Error: actor no aprobado (is_active=false) no puede actuar", async () => {
    // Crear un actor nuevo sin aprobar
    const unapprovedActor = anchor.web3.Keypair.generate();
    const airdropSig = await provider.connection.requestAirdrop(
      unapprovedActor.publicKey,
      5 * anchor.web3.LAMPORTS_PER_SOL
    );
    await provider.connection.confirmTransaction(airdropSig);

    const [unapprovedPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), unapprovedActor.publicKey.toBuffer()],
      program.programId
    );
    // Registrar pero NO aprobar
    await program.methods
      .registerActor("Granjero Sin Aprobar", ActorRole.dairyFarmer)
      .accounts({
        actorAccount: unapprovedPda,
        wallet: unapprovedActor.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([unapprovedActor])
      .rpc();

    const configAccount = await program.account.programConfig.fetch(configPda);
    const nextBatchId = configAccount.nextBatchId.toNumber();
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        unapprovedActor.publicKey.toBuffer(),
        new anchor.BN(nextBatchId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    try {
      await program.methods
        .createMilkBatch("Granja No Aprobada", new anchor.BN(200), 3, 2)
        .accounts({
          programConfig: configPda,
          milkBatch: batchPda,
          actorAccount: unapprovedPda,
          wallet: unapprovedActor.publicKey,
          systemProgram: anchor.web3.SystemProgram.programId,
        } as any)
        .signers([unapprovedActor])
        .rpc();
      throw new Error("Debería haber fallado");
    } catch (err: any) {
      expect(err.error?.errorCode?.code ?? err.message).to.include("NotActive");
    }
  });

  it("7. Error: actor que no es current_owner no puede transferir custodia", async () => {
    const batchId = new anchor.BN(1);
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        farmer.publicKey.toBuffer(),
        batchId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );
    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );

    try {
      // El farmer intenta transferir custodia del lote 1, pero ya no es el owner
      await program.methods
        .transferCustody(farmer.publicKey)
        .accounts({
          milkBatch: batchPda,
          actorAccount: transporterPda,
          wallet: transporter.publicKey,
        } as any)
        .signers([transporter])
        .rpc();
      throw new Error("Debería haber fallado");
    } catch (err: any) {
      // El batch ya está en PlantReceived, no InTransit, así que falla con InvalidState o NotCurrentOwner
      const code = err.error?.errorCode?.code ?? err.message;
      expect(
        code.includes("NotCurrentOwner") || code.includes("InvalidState")
      ).to.be.true;
    }
  });

  it("8. Rechazo de lote por laboratorio (passed=false)", async () => {
    // Creamos un segundo lote para no interferir con el lote 1
    const [farmerPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), farmer.publicKey.toBuffer()],
      program.programId
    );
    const configAccount = await program.account.programConfig.fetch(configPda);
    const nextBatchId = configAccount.nextBatchId.toNumber();
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        farmer.publicKey.toBuffer(),
        new anchor.BN(nextBatchId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    // Crear lote
    await program.methods
      .createMilkBatch("Granja Rechazo", new anchor.BN(300), 3, 2)
      .accounts({
        programConfig: configPda,
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([farmer])
      .rpc();

    // Transferir a planta UHT
    const [uhtPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), uhtProcessor.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .transferCustody(uhtProcessor.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
      } as any)
      .signers([farmer])
      .rpc();

    // Recibir en planta
    await program.methods
      .receiveAtPlant()
      .accounts({
        milkBatch: batchPda,
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
      } as any)
      .signers([uhtProcessor])
      .rpc();

    // Lab rechaza el lote (passed = false)
    const [labPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), lab.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .uploadLabResults("QmHashRechazado", false)
      .accounts({
        milkBatch: batchPda,
        actorAccount: labPda,
        wallet: lab.publicKey,
      } as any)
      .signers([lab])
      .rpc();

    const batchAccount = await program.account.milkBatch.fetch(batchPda);
    expect(batchAccount.status.rejected).to.not.be.undefined;
  });

  // ─── FLUJO E2E COMPLETO ───────────────────────────────────────────────────

  it("9. Flujo E2E: Granja → Transporte → Planta → Lab → Envasado → Distribución", async () => {
    // Crear actor Distribuidor
    const distributor = anchor.web3.Keypair.generate();
    const airdropSig = await provider.connection.requestAirdrop(
      distributor.publicKey,
      10 * anchor.web3.LAMPORTS_PER_SOL
    );
    await provider.connection.confirmTransaction(airdropSig);

    const [distributorPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), distributor.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .registerActor("Logística Rápida", ActorRole.distributor)
      .accounts({
        actorAccount: distributorPda,
        wallet: distributor.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([distributor])
      .rpc();

    // Aprobar distribuidor
    await program.methods
      .approveActor()
      .accounts({
        programConfig: configPda,
        actorAccount: distributorPda,
        authority: admin.publicKey,
      })
      .rpc();

    const [farmerPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), farmer.publicKey.toBuffer()],
      program.programId
    );
    const [uhtPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), uhtProcessor.publicKey.toBuffer()],
      program.programId
    );
    const [labPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), lab.publicKey.toBuffer()],
      program.programId
    );

    // Crear nuevo lote E2E
    const configAccount = await program.account.programConfig.fetch(configPda);
    const nextBatchId = configAccount.nextBatchId.toNumber();
    const [batchPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("milk_batch"),
        farmer.publicKey.toBuffer(),
        new anchor.BN(nextBatchId).toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );

    // 1. Granja crea el lote
    await program.methods
      .createMilkBatch("Granja E2E", new anchor.BN(2000), 4, 2)
      .accounts({
        programConfig: configPda,
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([farmer])
      .rpc();

    expect(
      (await program.account.milkBatch.fetch(batchPda)).status.rawMilkStored
    ).to.not.be.undefined;

    // 2. Transferir al transportista
    const [transporterPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), transporter.publicKey.toBuffer()],
      program.programId
    );
    await program.methods
      .transferCustody(transporter.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: farmerPda,
        wallet: farmer.publicKey,
      } as any)
      .signers([farmer])
      .rpc();

    // 3. Telemetría en tránsito (temperatura OK: 3°C)
    const curBatch = await program.account.milkBatch.fetch(batchPda);
    const [telemetryPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("telemetry"),
        curBatch.id.toArrayLike(Buffer, "le", 8),
        new anchor.BN(curBatch.eventCount).toArrayLike(Buffer, "le", 4),
      ],
      program.programId
    );
    await program.methods
      .recordTelemetry("Lat: 4.7, Lon: -74.1", 3)
      .accounts({
        telemetryEvent: telemetryPda,
        milkBatch: batchPda,
        actorAccount: transporterPda,
        wallet: transporter.publicKey,
        systemProgram: anchor.web3.SystemProgram.programId,
      } as any)
      .signers([transporter])
      .rpc();

    const telemetry = await program.account.telemetryEvent.fetch(telemetryPda);
    expect(telemetry.isAlert).to.be.false; // 3°C ≤ 4°C → sin alerta

    // 4. Transferir a planta UHT
    await program.methods
      .transferCustody(uhtProcessor.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: transporterPda,
        wallet: transporter.publicKey,
      } as any)
      .signers([transporter])
      .rpc();

    // 5. Recibir en planta
    await program.methods
      .receiveAtPlant()
      .accounts({
        milkBatch: batchPda,
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
      } as any)
      .signers([uhtProcessor])
      .rpc();

    // 6. Lab aprueba resultados
    await program.methods
      .uploadLabResults("QmHashE2E12345", true)
      .accounts({
        milkBatch: batchPda,
        actorAccount: labPda,
        wallet: lab.publicKey,
      } as any)
      .signers([lab])
      .rpc();

    expect(
      (await program.account.milkBatch.fetch(batchPda)).status.labTested
    ).to.not.be.undefined;

    // 7. Procesar UHT y envasar
    await program.methods
      .processUhtAndPackage()
      .accounts({
        milkBatch: batchPda,
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
      } as any)
      .signers([uhtProcessor])
      .rpc();

    expect(
      (await program.account.milkBatch.fetch(batchPda)).status.packaged
    ).to.not.be.undefined;

    // 8. Transferir al distribuidor
    await program.methods
      .transferCustody(distributor.publicKey)
      .accounts({
        milkBatch: batchPda,
        actorAccount: uhtPda,
        wallet: uhtProcessor.publicKey,
      } as any)
      .signers([uhtProcessor])
      .rpc();

    // 9. Distribuidor confirma entrega
    await program.methods
      .distributeBatch()
      .accounts({
        milkBatch: batchPda,
        actorAccount: distributorPda,
        wallet: distributor.publicKey,
      } as any)
      .signers([distributor])
      .rpc();

    const finalBatch = await program.account.milkBatch.fetch(batchPda);
    expect(finalBatch.status.distributed).to.not.be.undefined;
  });

  it("10. Revocar un certificado emitido", async () => {
    const batchId = new anchor.BN(1);
    const certId = new anchor.BN(1);

    const [certPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [
        Buffer.from("certificate"),
        batchId.toArrayLike(Buffer, "le", 8),
        certId.toArrayLike(Buffer, "le", 8),
      ],
      program.programId
    );
    const [labPda] = anchor.web3.PublicKey.findProgramAddressSync(
      [Buffer.from("actor"), lab.publicKey.toBuffer()],
      program.programId
    );

    await program.methods
      .revokeCertificate("Error en el análisis de laboratorio")
      .accounts({
        certificate: certPda,
        actorAccount: labPda,
        wallet: lab.publicKey,
      } as any)
      .signers([lab])
      .rpc();

    const certAccount = await program.account.certificate.fetch(certPda);
    expect(certAccount.status.revoked).to.not.be.undefined;
  });
});
