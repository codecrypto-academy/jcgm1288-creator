# Plan de Acción Técnico: Supply Chain Tracker

Este documento detalla las tareas técnicas específicas y de bajo nivel necesarias para completar el proyecto, siguiendo las prioridades establecidas en el `ANALISIS_PROYECTO.md`.

---

### **Prioridad 1: Finalizar Smart Contract y Tests (`sc/`)**

#### **Tarea 1.1: Alinear `SupplyChain.sol` con `README.md`**

El objetivo es modificar el contrato para que las estructuras de datos y las firmas de funciones coincidan exactamente con la especificación, mejorando la coherencia.

1.  **Modificar `struct User`:**
    *   **Archivo:** `sc/src/SupplyChain.sol`
    *   **Acción:** Eliminar el campo `string memory name;`. La especificación no lo incluye y el nombre puede gestionarse fuera de la cadena para ahorrar gas.

2.  **Modificar `function requestUserRole`:**
    *   **Archivo:** `sc/src/SupplyChain.sol`
    *   **Acción:** Eliminar el parámetro `string memory _name`. La nueva firma será: `function requestUserRole(string memory _role) public`. Ajustar la lógica interna para que ya no almacene el nombre.

3.  **Modificar `struct Token`:**
    *   **Archivo:** `sc/src/SupplyChain.sol`
    *   **Acción 1:** Cambiar el nombre del campo `address owner` a `address creator` para que coincida con la especificación.
    *   **Acción 2:** Añadir el campo `uint256 dateCreated;`.
    *   **Acción 3:** En la función `createToken`, asignar el valor de `block.timestamp` al nuevo campo `dateCreated`.

4.  **Modificar `struct Transfer`:**
    *   **Archivo:** `sc/src/SupplyChain.sol`
    *   **Acción 1:** Añadir el campo `uint256 dateCreated;`.
    *   **Acción 2:** En la función `transfer`, asignar el valor de `block.timestamp` al nuevo campo `dateCreated`.

#### **Tarea 1.2: Implementar Tests Unitarios Faltantes en `SupplyChain.t.sol`**

El objetivo es alcanzar una cobertura de tests cercana al 100% para garantizar la robustez y seguridad del contrato.

1.  **Tests de Casos Límite para Transferencias:**
    *   `testTransferZeroAmount()`: Verificar que una transferencia con `_amount = 0` revierte con el mensaje `Amount must be greater than 0`.
    *   `testTransferToSameAddress()`: Verificar que una transferencia a `msg.sender` revierte con el mensaje `Cannot transfer to yourself`.
    *   `testTransferNonExistentToken()`: Intentar transferir un `_tokenId` que no existe y verificar que la transacción revierte.
    *   `testAcceptNonExistentTransfer()`: Intentar aceptar un `_transferId` que no existe y verificar que la transacción revierte.
    *   `testDoubleAcceptTransfer()`: Aceptar una transferencia, y luego intentar aceptarla de nuevo. Verificar que el segundo intento revierte con el mensaje `Transfer not pending`.
    *   `testTransferAfterRejection()`: Rechazar una transferencia y luego intentar aceptarla. Verificar que el intento de aceptación revierte con el mensaje `Transfer not pending`.

2.  **Tests de Flujos de Roles Específicos:**
    *   `testTransferFromFactoryToRetailer()`: Implementar un test que siga el flujo: `Factory` (aprobado) transfiere un token a `Retailer` (aprobado) y este lo acepta.
    *   `testTransferFromRetailerToConsumer()`: Implementar un test que siga el flujo: `Retailer` (aprobado) transfiere un token a `Consumer` (aprobado) y este lo acepta.

3.  **Tests de Permisos:**
    *   `testUnapprovedUserCannotTransfer()`: Un usuario registrado pero con estado `Pending` intenta llamar a `transfer()`. Verificar que revierte con el modifier `onlyApprovedUser`.

4.  **Tests de Eventos:**
    *   Crear tests individuales y específicos para cada evento (`UserStatusChanged`, `TokenCreated`, `TransferAccepted`, etc.) para verificar que se emiten con los parámetros correctos en cada operación clave.

5.  **Tests de Trazabilidad:**
    *   `testTraceabilityFlow()`: Crear un test complejo que simule:
        1.  `Producer` crea Token A (ID 1).
        2.  `Factory` recibe Token A.
        3.  `Factory` crea Token B (ID 2) usando Token A como `parentId`.
        4.  `Retailer` recibe Token B.
        5.  `Retailer` crea Token C (ID 3) usando Token B como `parentId`.
        6.  Desde el test, llamar a `getToken(3)` y verificar que `parentId` es 2. Luego llamar a `getToken(2)` y verificar que `parentId` es 1.

---

### **Prioridad 2: Implementar Funcionalidades Críticas en Frontend (`web/`)**

#### **Tarea 2.1: Implementar Formulario de Registro de Usuario** ✔️

*   **Archivo:** `web/src/app/page.tsx`
*   **Lógica Detallada:**
    1.  En el renderizado principal, comprobar `if (address && !user)`. Si es `true`, mostrar el componente de registro.
    2.  El componente de registro contendrá un formulario con:
        *   Un elemento `<select>` con los roles: "Producer", "Factory", "Retailer", "Consumer".
        *   Un botón de "Submit".
    3.  Al enviar el formulario, ejecutar una función `handleRegister(role)`.
    4.  Esta función llamará a `web3Service.requestUserRole(role)`.
    5.  En `web3.ts`, crear el método `requestUserRole(role: string)` que ejecute `const tx = await this.contract.requestUserRole(role); await tx.wait();`.
    6.  Mientras la transacción está pendiente, el botón de "Submit" debe estar deshabilitado y mostrar un spinner.
    7.  Usar una librería como `react-hot-toast` para mostrar notificaciones de éxito o error.

#### **Tarea 2.2: Implementar Creación de Tokens** ✔️

*   **Archivo:** `web/src/app/tokens/create/page.tsx`
*   **Lógica Detallada:**
    1.  El componente debe ser protegido; si el usuario no está aprobado o es un `Consumer`, redirigir o mostrar un mensaje de error.
    2.  Crear un formulario con los campos: `name` (text), `totalSupply` (number), `features` (textarea).
    3.  Si `user.role` es `Factory` o `Retailer`, mostrar un campo adicional: un `<select>` para `Parent Token`.
    4.  Para poblar este `<select>`, obtener los tokens del usuario con `web3Service.getUserTokens()` y luego `web3Service.getToken(id)` para obtener sus nombres.
    5.  Al enviar, llamar a `web3Service.createToken(name, supply, features, parentId || 0)`.
    6.  En `web3.ts`, implementar el método `createToken` que llame a la función del contrato y espere la confirmación.
    7.  Implementar estados de carga y notificaciones.

#### **Tarea 2.3: Implementar Gestión de Transferencias Pendientes** ✔️

*   **Archivo:** `web/src/app/transfers/page.tsx`
*   **Lógica Detallada:**
    1.  En un `useEffect`, llamar a `web3Service.getUserTransfers()`.
    2.  Filtrar el array de transferencias para obtener solo las que cumplan `transfer.to === address && transfer.status === 'Pending'`.
    3.  Mapear los resultados para renderizar un componente `TransferItem` por cada transferencia pendiente.
    4.  El componente `TransferItem` mostrará los detalles (`from`, `tokenId`, `amount`) y dos botones: "Accept" y "Reject".
    5.  El botón "Accept" llamará a una función `handleAccept(transferId)` que a su vez ejecutará `web3Service.acceptTransfer(transferId)`.
    6.  El botón "Reject" llamará a `handleReject(transferId)` que ejecutará `web3Service.rejectTransfer(transferId)`.
    7.  Tras una acción exitosa, se debe volver a cargar la lista de transferencias para actualizar la UI.

---

### **Prioridad 3: Completar Resto de Páginas y UI/UX (`web/`)**

#### **Tarea 3.1: Implementar Panel de Administración**

*   **Archivo:** `web/src/app/admin/users/page.tsx`
*   **Lógica Detallada:**
    1.  Implementar protección de ruta: `if (user.address !== CONTRACT_CONFIG.adminAddress)` redirigir a `/dashboard`.
    2.  En un `useEffect`, llamar a `web3Service.getAllUsers()`.
    3.  Renderizar los datos en el componente `UserTable`.
    4.  En la tabla, para cada usuario, si `user.status === 'Pending'`, renderizar los botones "Approve" y "Reject".
    5.  El botón "Approve" llamará a `web3Service.changeStatusUser(userAddress, 1)`.
    6.  El botón "Reject" llamará a `web3Service.changeStatusUser(userAddress, 2)`.
    7.  Actualizar la lista de usuarios después de cada acción.

#### **Tarea 3.2: Implementar Dashboards por Rol y Detalles de Tokens**

*   **Archivo:** `web/src/app/dashboard/page.tsx`
    *   **Lógica:** Usar el `user.role` del `Web3Context` para renderizar condicionalmente diferentes componentes con resúmenes y accesos directos relevantes para cada rol.
*   **Archivo:** `web/src/app/tokens/[id]/page.tsx`
    *   **Lógica:**
        1.  Extraer el `id` de los parámetros de la URL.
        2.  Llamar a `web3Service.getToken(id)` y `web3Service.getTokenBalance(id, address)` para obtener los datos.
        3.  Mostrar toda la información del token.
        4.  Si `token.parentId` es mayor que 0, renderizar un `Link` de Next.js hacia `/tokens/${token.parentId}` para permitir la trazabilidad.

#### **Tarea 3.3: Mostrar Rol de Usuario en el Header**

*   **Archivo:** `web/src/components/layout/Header.tsx` (o el componente de cabecera principal).
*   **Lógica Detallada:**
    1.  En el componente del header, acceder al objeto `user` desde el `Web3Context`.
    2.  Si `user` y `user.role` existen, modificar el componente que muestra la dirección de la wallet.
    3.  Mostrar el rol del usuario junto a la dirección acortada. Por ejemplo: `<span>{user.role} | {formattedAddress}</span>`.
    4.  Esto proporciona al usuario información contextual inmediata sobre su rol actual en la aplicación.

---

### **Prioridad 4: Pruebas y Refinamiento**

#### **Tarea 4.1: Añadir Manejo de Errores y Estados de Carga Globales**

*   **Acción:** En cada componente que realice una transacción (`create/token`, `transfers`, `admin/users`):
    1.  Utilizar un estado local `const [isLoading, setIsLoading] = useState(false)`.
    2.  Envolver las llamadas a `web3Service` en un bloque `try...finally`.
    3.  `setIsLoading(true)` antes de la llamada.
    4.  `setIsLoading(false)` en el bloque `finally`.
    5.  Usar el estado `isLoading` para deshabilitar botones y mostrar indicadores visuales.
    6.  En el bloque `catch`, mostrar un toast de error al usuario.

---

### **5. Flujos de Validación Manual Post-Implementación**

Una vez implementadas todas las tareas técnicas, es crucial realizar una validación manual completa. Sigue estos flujos para asegurar que la aplicación funciona como se espera.

#### **Flujo 1: Registro, Aprobación y Acceso de un Nuevo Usuario**

1.  **Preparación:** Abre una ventana de navegador en modo incógnito para tener una sesión de MetaMask limpia. Importa una cuenta de Anvil que no sea la del administrador (ej. la cuenta #2, `producer`).
2.  **Conexión y Registro:**
    *   Visita `http://localhost:3000`.
    *   Conecta tu wallet. La aplicación debería detectar que no estás registrado.
    *   Selecciona el rol "Producer" en el formulario y envía la solicitud.
    *   **Verifica:** Deberías ver un mensaje indicando que tu solicitud está pendiente de aprobación. Intenta navegar a `/tokens/create`; el acceso debería estar bloqueado.
3.  **Aprobación del Administrador:**
    *   En tu navegador principal (donde tienes la cuenta de Admin conectada), ve a `/admin/users`.
    *   **Verifica:** Deberías ver al nuevo usuario con el estado "Pending".
    *   Haz clic en el botón "Approve".
    *   **Verifica:** El estado del usuario en la tabla debería cambiar a "Approved".
4.  **Acceso del Usuario Aprobado:**
    *   Vuelve a la ventana de incógnito.
    *   Refresca la página.
    *   **Verifica:** Ahora deberías ver el dashboard principal para el rol "Producer". Navega a `/tokens/create`; ahora deberías tener acceso al formulario.

#### **Flujo 2: Cadena de Suministro Completa (Producer → Factory → Retailer → Consumer)**

1.  **Paso 1: Producer Crea y Transfiere Materia Prima**
    *   Con la cuenta del Producer, ve a `/tokens/create`.
    *   Crea un token (ej. "Lote de Trigo", cantidad 1000).
    *   **Verifica:** El token aparece en tu lista de tokens en `/tokens`.
    *   Desde la página de detalle del token, inicia una transferencia de 500 unidades a la dirección de una cuenta `Factory`.
2.  **Paso 2: Factory Recibe y Procesa**
    *   Conecta con la cuenta del `Factory`.
    *   Ve a `/transfers`.
    *   **Verifica:** Deberías ver la transferencia pendiente.
    *   Acepta la transferencia.
    *   **Verifica:** Tu balance del token "Lote de Trigo" ahora es 500.
    *   Ve a `/tokens/create` y crea un nuevo token (ej. "Harina de Trigo", cantidad 250), seleccionando "Lote de Trigo" como token padre.
    *   Transfiere 100 unidades de "Harina de Trigo" a una cuenta `Retailer`.
3.  **Paso 3: Retailer Recibe y Distribuye**
    *   Conecta con la cuenta `Retailer`, acepta la transferencia de "Harina de Trigo".
    *   Transfiere 20 unidades a una cuenta `Consumer`.
4.  **Paso 4: Consumer Recibe y Verifica Trazabilidad**
    *   Conecta con la cuenta `Consumer` y acepta la transferencia.
    *   Ve a la página de detalles del token "Harina de Trigo".
    *   **Verifica:** Deberías ver un campo "Parent Token" o "Origen" que enlaza al "Lote de Trigo". Haz clic en él.
    *   **Verifica:** Deberías ser redirigido a la página de detalles del "Lote de Trigo", completando el ciclo de trazabilidad.

#### **Flujo 3: Verificación de Permisos y Restricciones**

1.  **Acceso no autorizado a Admin:** Conecta con cualquier cuenta que no sea la del administrador e intenta acceder a `/admin/users`. **Verifica:** Deberías ser redirigido al dashboard principal.
2.  **Operación sin aprobación:** Registra una nueva cuenta pero no la apruebes. Intenta crear un token. **Verifica:** La acción debe fallar o estar deshabilitada en la UI.
3.  **Transferencia inválida por rol:** Con la cuenta del `Producer`, intenta transferir un token directamente a una cuenta `Retailer`. **Verifica:** La transacción debe ser revertida por el contrato, y el frontend debería mostrar un mensaje de error.
