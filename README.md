# Supply Chain Tracker

Una aplicación descentralizada (DApp) full-stack para rastrear la cadena de suministro de productos desde el productor hasta el consumidor final, utilizando smart contracts en Solidity y un frontend moderno con Next.js.

## Contenido

- [Descripción General](#descripción-general)
- [Autor y Propietario del código](#autor-y-propietario-del-código)
- [Vídeo Demostrativo](#vídeo-demostrativo)
- [Stack Tecnológico](#stack-tecnológico)
- [Requisitos Previos](#requisitos-previos)
- [Instalación y Configuración](#instalación-y-configuración)
- [Configuración del Frontend](#configuración-del-frontend)
- [Ejecución Local](#ejecución-local)
- [Guía de Uso](#guía-de-uso)
- [Testing](#testing)
- [Contrato: Funciones y Eventos](#contrato-funciones-y-eventos)
- [Seguridad](#seguridad)
- [Desarrollo](#desarrollo)
- [Desarrollo con IA y MCP](#desarrollo-con-ia-y-mcp)
- [Troubleshooting](#troubleshooting)
- [Recursos](#recursos)
- [Licencia](#licencia)
- [Contacto](#contacto)

## 🎯 Descripción General

Supply Chain Tracker es un sistema blockchain que permite rastrear productos a través de diferentes etapas de la cadena de suministro. Cada participante (Productor, Fábrica, Minorista, Consumidor) tiene roles específicos y permisos controlados mediante smart contracts, garantizando transparencia e integridad en toda la cadena.

### Características Clave

- **5 Actores en la Cadena:** Admin (gestor), Producer, Factory, Retailer, Consumer
- **Sistema de Aprobación:** Los usuarios se registran y deben ser aprobados por el administrador
- **Transferencias Controladas:** Las transferencias están restringidas por rol, garantizando el flujo correcto
- **Trazabilidad Completa:** Cada token derivado mantiene referencia a su token padre
### Gestión de Transferencias: Sistema de aceptación/rechazo de transferencias pendientes

## Autor y Propietario del código

- **Juan Carlos Gómez Mandujano** - Estudiante de CodeCrypto

## 🎥 Vídeo Demostrativo

A continuación, se muestra un vídeo que recorre la funcionalidad principal de la aplicación, desde el registro de usuarios hasta la transferencia y trazabilidad de un producto. Haz clic en la imagen para verlo:

[![Vídeo Demostrativo de Supply Chain Tracker](https://img.youtube.com/vi/dU04qNtDhIc/hqdefault.jpg)](https://www.youtube.com/watch?v=dU04qNtDhIc)

## 🔧 Stack Tecnológico

### Smart Contracts
- **Lenguaje:** Solidity 0.8.20+
- **Framework:** Foundry (Forge, Anvil, Cast)
- **Testing:** Foundry Test Framework

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Lenguaje:** TypeScript 5+
- **Web3:** Ethers.js v6+
- **UI Components:** Material-UI (MUI) + Lucide React
- **Notificaciones:** React Hot Toast, Sonner

### Desarrollo Local
- **Red Local:** Anvil (Ethereum local testnet)
- **Wallet:** MetaMask

## 📋 Requisitos Previos

- **Node.js** v18+
- **npm** o **yarn**
- **Foundry** instalado globalmente ([guía](https://book.getfoundry.sh/getting-started/installation))
- **MetaMask** (extensión del navegador)

## 🚀 Instalación y Configuración

### Smart Contracts (sc/)

```bash
cd sc
forge install
forge build
forge test
```

### Frontend (web/)

```bash
cd web
npm install
cp .env.example .env.local  # En Windows/PowerShell: Copy-Item .env.example .env.local
```

## ⚙️ Configuración del Frontend

Copia `.env.example` a `.env.local` y rellena los valores:

```env
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...     # Tras desplegar el contrato
NEXT_PUBLIC_NETWORK_ID=31337           # Para Anvil
NEXT_PUBLIC_ADMIN_ADDRESS=0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
```

## 🏃 Ejecución Local

**Terminal 1:** Inicia Anvil (red local)
```bash
cd sc
anvil
```

**Terminal 2:** Despliega el contrato
```bash
cd sc
forge script script/Deploy.s.sol:Deploy \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  --broadcast
```
Copia la dirección del contrato en `.env.local`.

**Terminal 3:** Inicia el frontend
```bash
cd web
npm run dev
```

Abre `http://localhost:3000` y conecta MetaMask a `http://127.0.0.1:8545` (Chain ID: 31337).

## 📖 Guía de Uso

**Flujo típico:**

1. **Registrarse** — Conecta MetaMask y solicita un rol (Producer, Factory, Retailer, Consumer)
2. **Aprobación** — El admin aprueba tu solicitud en `/admin/users`
3. **Crear Tokens** — Los usuarios aprobados (excepto Consumidores) crean tokens
4. **Transferir** — Según tu rol:
   - Producer → Factory
   - Factory → Retailer
   - Retailer → Consumer
5. **Aceptar/Rechazar** — El destinatario acepta o rechaza la transferencia
6. **Rastrear** — Cada token derivado tiene un token padre, permitiendo la trazabilidad

## 🧪 Testing

```bash
cd sc

forge test              # Ejecutar todos los tests
forge test -vv          # Con output detallado
forge coverage          # Ver cobertura
```

Los tests cubren: gestión de usuarios, creación de tokens, transferencias, validación de roles y casos límite.

## 📝 Contrato: Funciones y Eventos

**Funciones principales:**
- `requestUserRole(role)` — Usuario solicita un rol
- `changeStatusUser(address, status)` — Admin aprueba/rechaza usuarios
- `createToken(name, supply, features, parentId)` — Crear token
- `transfer(to, tokenId, amount)` — Transferir token (pendiente)
- `acceptTransfer(transferId)` — Aceptar una transferencia
- `rejectTransfer(transferId)` — Rechazar una transferencia

**Eventos principales:**
- `UserRoleRequested` — Usuario solicita rol
- `UserStatusChanged` — Admin cambió estado de usuario
- `TokenCreated` — Token creado
- `TransferRequested` — Transferencia pendiente
- `TransferAccepted` — Transferencia aceptada
- `TransferRejected` — Transferencia rechazada


## 🔐 Seguridad

- **onlyAdmin:** Solo el administrador del contrato puede aprobar/rechazar usuarios
- **onlyApprovedUser:** Solo usuarios con estado `Approved` pueden realizar operaciones
- **Validación de Roles:** Las transferencias se validan según los roles de emisor y receptor
- **Control de Balance:** Se verifica que el emisor tenga saldo suficiente antes de transferir

## 🛠️ Desarrollo

La arquitectura del frontend se centra en tres componentes clave:

-   **Contexto Principal (`Web3Context.tsx`):** Gestiona el estado global de la aplicación, como la conexión de la wallet, la dirección del usuario y su rol. Provee esta información a todos los componentes que la necesiten.

-   **Servicio Web3 (`web/src/lib/web3.ts`):** Actúa como una capa de comunicación que centraliza todas las llamadas al smart contract. Traduce las funciones del contrato para que sean fácilmente consumibles desde el frontend.

-   **Componentes Reutilizables (`/components`):** Los componentes de la interfaz de usuario están organizados por funcionalidad (ej. `tokens`, `transfers`) y utilizan el `Web3Context` y el `Web3Service` para mostrar datos y ejecutar transacciones.

## 🤖 Desarrollo con IA y MCP

### Retrospectiva del uso de la IA
Durante el desarrollo se hizo un uso intensivo de asistentes de IA. La retrospectiva de esta experiencia se encuentra en el fichero `FicheroIA.md`.

- **IAs usadas:**
  - 90% Gemini 2.5 Pro
  - 10% Otras (Claude, ChatGPT, etc.)

- **Tiempo consumido:**
  - Desarrollo de Smart contract: 2 días
  - Desarrollo Web: 6 días

- **Errores más habituales y observaciones:**
  - **Visión de túnel:** El uso de Gemini 2.5 Pro a través de una API key en lugar de una integración nativa como la de GitHub Copilot Pro generó en ocasiones una "visión de túnel", dificultando el mantenimiento del contexto global del proyecto.
  - **Falta de verificación UI:** El asistente no tenía capacidad para verificar si los cambios propuestos en la UI se renderizaban correctamente, lo que exigía una revisión manual constante.

### Construcción de un MCP (Model Context Protocol)
Para facilitar la interacción programática con las herramientas, se desarrolló un servidor MCP que envuelve los CLIs de Foundry (`anvil`, `cast`, `forge`).

- El desarrollo de este servidor se encuentra en el directorio `./mcp/`.

#### Instalación y Ejecución
1.  **Navega al directorio:**
    ```bash
    cd mcp
    ```
2.  **Instala las dependencias:**
    ```bash
    npm install
    ```
3.  **Inicia el servidor:**
    ```bash
    npm start
    ```
    El servidor escuchará en `http://localhost:3001`.

#### Ejemplo de Uso (PowerShell)
Para ejecutar un comando, envía una solicitud POST al endpoint `/run`. Por ejemplo, para ejecutar `forge test`:
```powershell
$body = @{
    command = "forge"
    args    = @("test")
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:3001/run -Method POST -ContentType "application/json" -Body $body
```

## 🐛 Troubleshooting

**MetaMask no se conecta**
- Verifica que Anvil está ejecutándose en `http://127.0.0.1:8545`
- Añade la red en MetaMask: RPC `http://127.0.0.1:8545`, Chain ID `31337`

**El contrato no despliega**
- Verifica que Anvil está corriendo
- Ejecuta el script de despliegue (ver sección Ejecución Local)
- Copia la dirección a `.env.local`

**Tests fallan**
```bash
cd sc
forge clean
forge build
forge test -vvv
```

## 📚 Recursos

- [Documentación de Solidity](https://docs.soliditylang.org/)
- [Guía de Foundry](https://book.getfoundry.sh/)
- [Documentación de Ethers.js v6](https://docs.ethers.org/v6/)
- [Next.js App Router](https://nextjs.org/docs/app)
- [Documentación de Material-UI (MUI)](https://mui.com/)

## 📄 Licencia

Este proyecto está bajo licencia MIT. Ver `LICENSE` para más detalles.

## 👥 Contacto

Para preguntas o sugerencias, por favor abre un issue o contacta al mantenedor del proyecto.

---

**Última actualización:** Noviembre 2025
