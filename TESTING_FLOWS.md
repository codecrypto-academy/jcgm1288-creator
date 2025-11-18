# Guía de Pruebas: Funcionalidades Críticas del Frontend

Este documento contiene una serie de pasos de validación manual para probar las funcionalidades implementadas correspondientes a la **Prioridad 2** del `PLAN_TECNICO.md`.

Sigue estos flujos en orden para asegurar que cada nueva funcionalidad se comporta como se espera.

---

### **Flujo 1: Registro, Aprobación y Acceso de un Nuevo Usuario**

Este flujo verifica que un usuario completamente nuevo puede registrarse, ser aprobado por el administrador y acceder a la aplicación con su rol correspondiente.

1.  **Preparación (Navegador de Incógnito):**
    *   Abre una nueva ventana de navegador en **modo incógnito**. Esto te dará una sesión de MetaMask limpia y sin caché.
    *   En MetaMask, importa una cuenta de Anvil que **no sea la del administrador**. Por ejemplo, la cuenta #2, que puedes designar como tu `Producer`.

2.  **Conexión y Registro (Como `Producer`):**
    *   Visita `http://localhost:3000`.
    *   Haz clic en "Conectar Wallet".
    *   **Verifica:** La aplicación debería detectar que tu dirección no está registrada y mostrarte el **formulario de registro de usuario**.
    *   En el desplegable, selecciona el rol "**Producer**" y haz clic en "Registrarse".
    *   **Verifica:** Deberías ver una notificación de éxito (`toast`) indicando que tu solicitud está pendiente de aprobación. La página principal ya no debería mostrar el formulario, sino un estado de espera o el dashboard bloqueado.
    *   Intenta navegar manualmente a `/tokens/create`. El acceso debería estar bloqueado o deberías ser redirigido.

3.  **Aprobación (Como `Admin`):**
    *   Vuelve a tu navegador principal (donde tienes conectada la cuenta del `Admin`).
    *   Navega a la página de administración de usuarios (ej. `/admin/users`).
    *   **Verifica:** Deberías ver en la tabla al nuevo usuario (`Producer`) con el estado "Pending".
    *   Busca al usuario y haz clic en el botón "**Approve**".
    *   **Verifica:** El estado del usuario en la tabla debería cambiar inmediatamente a "Approved".

4.  **Acceso Final (Como `Producer`):**
    *   Regresa a la ventana de incógnito.
    *   **Refresca la página**.
    *   **Verifica:** Ahora deberías ver el dashboard principal correspondiente al rol "Producer". Ya no deberías ver el formulario de registro.
    *   Navega a `/tokens/create`. Ahora deberías tener acceso completo al formulario para crear un nuevo token.

---

### **Flujo 2: Creación de Tokens y Transferencias**

Este flujo simula una parte de la cadena de suministro.

1.  **Producer Crea un Token:**
    *   Asegúrate de estar conectado con tu cuenta de `Producer` (aprobada).
    *   Ve a `/tokens/create`.
    *   Rellena el formulario para crear un token de materia prima (ej: Nombre: "Lote de Algodón", Supply: 1000, Features: "Orgánico").
    *   **Verifica:** Tras enviar, deberías ver una notificación de éxito y ser redirigido al dashboard.

2.  **Factory Recibe Transferencia:**
    *   Ahora, conéctate con una cuenta que tenga el rol de `Factory` (previamente registrada y aprobada).
    *   (Nota: La funcionalidad para *iniciar* una transferencia desde la UI aún no está construida, pero sí la de *recibirla*).
    *   Ve a la página de `/transfers`.
    *   **Verifica:** Si el `Producer` hubiera enviado una transferencia, aquí aparecería. Deberías ver un mensaje indicando que "No tienes ninguna transferencia pendiente". Esto confirma que la página funciona correctamente.

---

Si completas estos flujos sin encontrar errores, significa que las funcionalidades críticas del frontend que se han implementado están funcionando correctamente.
