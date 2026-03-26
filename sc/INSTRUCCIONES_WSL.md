# Guía Directa de Compilación y Despliegue en WSL

**1. Limpieza Total (Para empezar de cero o arreglar errores)**
```bash
rm -rf target .anchor test-ledger ~/.cargo-targets/sc
```

**2. Iniciar la Red Local**
En una terminal dedicada (no la cierres):
```bash
solana-test-validator --ledger ~/.test-ledger
```

**3. Compilar el Contrato (En entorno Linux para evitar Error 13)**
```bash
anchor build
```

**4. Sincronizar el ID del Programa (Obligatorio la primera vez)**
1. Mira tu nuevo ID: `solana address -k ~/.cargo-targets/sc/deploy/sc-keypair.json`
2. Cópialo en tu archivo `lib.rs` (en `declare_id!`) y en `Anchor.toml` (`[programs.localnet]`).
3. Vuelve a compilar para aplicar los cambios:
   `CARGO_TARGET_DIR=~/.cargo-targets/sc anchor build`

**5. Pedir Saldo (Obligatorio la primera vez)**
```bash
solana airdrop 4 --url localhost
```

**6. Desplegar usando Anchor**
Copia el contrato compilado hacia Windows para que Anchor lo encuentre y súbelo:
```bash
mkdir -p target/deploy
cp ~/.cargo-targets/sc/deploy/sc.so target/deploy/
cp ~/.cargo-targets/sc/deploy/sc-keypair.json target/deploy/

anchor deploy
```

> ⚠️ Si editas `lib.rs` desde Windows y el build tarda 0.5s (caché), fuerza recompilación con:
> ```bash
> touch programs/sc/src/lib.rs && CARGO_TARGET_DIR=~/.cargo-targets/sc anchor build
> ```

**7. Ejecutar los Tests (con el validator ya corriendo)**
```bash
CARGO_TARGET_DIR=~/.cargo-targets/sc anchor test --skip-build --provider.cluster localnet
```

---

## 🔄 Flujo Completo desde Cero (un solo bloque)

```bash
# 1. Reiniciar el validator limpio con tu wallet como faucet
rm -rf ~/.test-ledger
solana-test-validator --ledger ~/.test-ledger --reset --mint $(solana-keygen pubkey ~/.config/solana/id.json) &
sleep 5

# 2. Copiar el .so correcto y desplegar
cd '/mnt/c/PFM RUST/SC/sc'
mkdir -p target/deploy
cp ~/.cargo-targets/sc/deploy/sc.so target/deploy/
cp ~/.cargo-targets/sc/deploy/sc-keypair.json target/deploy/
anchor deploy

# 3. Ejecutar tests
ANCHOR_PROVIDER_URL=http://127.0.0.1:8899 ANCHOR_WALLET=~/.config/solana/id.json npx ts-mocha -p ./tests/tsconfig.json -t 1000000 ./tests/*.ts
```
