# Guía de Pruebas: Funcionalidades de UI/UX (Prioridad 3)

Este documento describe los pasos para verificar manualmente que las funcionalidades implementadas en la "Prioridad 3" (Dashboards, Detalles de Token y Header) funcionan como se espera.

---

### **Requisitos Previos**

1.  **Blockchain Local:** Asegúrate de tener una instancia de Anvil en ejecución.
    ```bash
    anvil
    ```
2.  **Contrato Desplegado:** El contrato `SupplyChain.sol` debe estar desplegado en la instancia de Anvil.
3.  **Servidor de Desarrollo:** La aplicación de Next.js debe estar corriendo.
    ```bash
    cd web
    npm run dev
    ```
4.  **Cuentas de MetaMask:** Ten al menos 3 cuentas de Anvil importadas en MetaMask para simular los roles:
    *   **Cuenta 1:** Admin (la que desplegó el contrato).
    *   **Cuenta 2:** Un usuario `Producer`.
    *   **Cuenta 3:** Un usuario `Consumer`.
    *   **(Opcional) Cuenta 4:** Un usuario `Factory` para el flujo de trazabilidad.

---

### **Flujo 1: Verificación del Dashboard por Roles y Header**

El objetivo es confirmar que el Header y el Dashboard se adaptan correctamente al rol del usuario conectado.

1.  **Conectar como Administrador:**
    *   Conecta MetaMask con la **Cuenta 1 (Admin)**.
    *   **Verificar Header:** La cabecera debe mostrar un Chip con el rol **"Admin"** junto a la dirección de la wallet.
    *   **Verificar Dashboard:** Navega a `/dashboard`. La página debe mostrar el título **"Panel de Administración"** y un botón grande que redirige a **"Gestionar Usuarios"**.

2.  **Registrar y Conectar como Producer:**
    *   Si aún no lo has hecho, conecta la **Cuenta 2** y regístrala con el rol **"Producer"**.
    *   Con la **Cuenta 1 (Admin)**, ve a `/admin/users` y aprueba la solicitud de la Cuenta 2.
    *   Conecta MetaMask con la **Cuenta 2 (Producer)** ya aprobada.
    *   **Verificar Header:** La cabecera debe mostrar el Chip **"Producer"**.
    *   **Verificar Dashboard:** Navega a `/dashboard`. La página debe mostrar el título **"Mis Tokens"** y un botón para **"Crear Nuevo Token"**.

3.  **Registrar y Conectar como Consumer:**
    *   De manera similar, registra la **Cuenta 3** con el rol **"Consumer"** y apruébala con el Admin.
    *   Conecta MetaMask con la **Cuenta 3 (Consumer)**.
    *   **Verificar Header:** La cabecera debe mostrar el Chip **"Consumer"**.
    *   **Verificar Dashboard:** Navega a `/dashboard`. La página debe mostrar el título **"Mis Tokens"**, pero **NO debe mostrar** el botón para "Crear Nuevo Token".

---

### **Flujo 2: Verificación de Detalles de Token y Trazabilidad**

Este flujo comprueba que la página de detalles del token muestra la información correcta y el enlace de trazabilidad.

1.  **Crear Tokens (requiere un `Producer` y un `Factory`):**
    *   Con la **Cuenta Producer**, crea un token base (ej: "Lote de Algodón", ID 1).
    *   Transfiere este token a una **Cuenta Factory** (requiere que la funcionalidad de transferencia esté implementada).
    *   La **Cuenta Factory** debe aceptar la transferencia.
    *   Con la **Cuenta Factory**, crea un nuevo token (ej: "Tela Procesada", ID 2), asegurándote de seleccionar "Lote de Algodón (ID 1)" como **Token Padre** en el formulario de creación.

2.  **Verificar Página de Detalles y Trazabilidad:**
    *   Con cualquier cuenta, navega directamente a la página del token hijo: `http://localhost:3000/tokens/2`.
    *   **Verificar Datos:** La página debe mostrar correctamente todos los detalles:
        *   Nombre: "Tela Procesada"
        *   ID: 2
        *   Suministro Total, Creador, Fecha, Características.
        *   Tu balance actual de este token.
    *   **Verificar Enlace de Trazabilidad:**
        *   La página debe mostrar un botón o enlace claramente visible que diga **"Ver Token Padre (ID: 1)"**.
        *   Haz clic en este enlace.
    *   **Verificar Redirección:** Deberías ser redirigido a la URL `http://localhost:3000/tokens/1`. La página ahora debe mostrar los detalles del "Lote de Algodón".

Si todos estos pasos se completan con éxito, las funcionalidades de la Prioridad 3 han sido implementadas y probadas correctamente.
