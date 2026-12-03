# Contratos de integración actuales

El frontend solo se conecta al backend desde rutas BFF de Next.js. Nunca se conecta directamente a PostgreSQL ni expone cookies de autenticación a JavaScript.

| Ruta frontend | Backend | Propósito |
|---|---|---|
| POST /api/auth/sign-in/email, POST /api/auth/sign-up/email, POST /api/auth/sign-out, GET /api/auth/get-session | /api/v1/authentication/* | Better Auth con correo, contraseña y cookie de sesión. El alta está cerrada si el backend no habilita registro y validación legal. |
| GET/POST /api/lab-registration | /api/v1/privacy/lab/* | Presentación de aviso, decisiones, aceptación firmada y enlace del prerregistro. Requiere entorno de laboratorio activo y aviso vigente. |
| GET /api/session/status, GET /api/identity | /api/v1/auth/status, /api/v1/auth/me | Estado de cuenta e identidad interna desde sesión autenticada. |
| /api/vertical/* | /api/v1/academic/* | Módulos, lecciones, avance y evaluaciones, protegidos por sesión y capacidades. |
| /api/admin/*, /api/dilemmas/* | /api/v1/admin/*, /api/v1/dilemmas/* | Administración y dilemas con permisos confirmados por backend. |
| /api/privacy/notices, /api/lab-notice | /api/v1/privacy/notices/current | Lectura del aviso vigente. No inventa contenido si el backend no lo entrega. |

Los BFF de autenticación limitan rutas, comprueban el origen en escrituras, aplican tamaño máximo al cuerpo, reenvían solo cookies permitidas y no pasan IP o agente de usuario al backend. Las rutas protegidas sin sesión responden con error de autenticación; conocer una URL no concede permisos.

## Estado observado

El código incluye las rutas BFF y sus contratos, pero ahora no hay backend ni PostgreSQL escuchando en este espacio. /api/lab-registration responde 503 y las APIs protegidas responden 401 sin sesión. Las pruebas de componentes y algunos E2E usan datos simulados; no demuestran persistencia real.

La autenticación está implementada en la rama de trabajo del backend. La migración v2.2 sigue candidata y no se ha aplicado a la base autorizada. El texto vigente del aviso institucional, la verificación de correo y la activación operacional de cuentas requieren configuración antes de recolectar datos.

Los documentos anteriores de esta carpeta describen contratos propuestos o etapas históricas. La fuente del contrato actual es el código del frontend y [los endpoints del backend](../../../LawWare-backend/docs/api/ENDPOINTS.md).
