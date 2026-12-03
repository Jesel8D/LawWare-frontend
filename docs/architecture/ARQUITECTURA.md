# Arquitectura y estado de integración

Next.js App Router organiza rutas públicas, vistas autenticadas y adaptadores BFF. El frontend no se conecta directamente a PostgreSQL. Los BFF validan entradas, limitan las rutas y reenvían cookies al backend; la autenticación y la autorización se verifican en el servidor.

## Recorrido actual

1. `/acceso` llama al BFF de Better Auth con correo y contraseña. La sesión vive en cookie HTTP-only; la página consulta el estado de la cuenta y dirige cuentas activas o pendientes.
2. `/registro` presenta el aviso simplificado desde el backend, registra solo las decisiones requeridas, exige aceptar aviso y términos, y envía los datos de registro una vez que el backend confirma esos pasos.
3. El backend enlaza la identidad con un prerregistro válido. Las cuentas nuevas permanecen pendientes hasta activación autorizada; el frontend no asigna roles.
4. Las vistas de aprendizaje, dilemas y administración consumen APIs mediante BFF. Cada operación protegida depende de la sesión y capacidades del backend.
5. `/demo/*` usa datos estáticos de desarrollo y se mantiene aislado de las rutas reales.

## Estado comprobado en este espacio

| Área | Código | Servicio actualmente activo |
|---|---|---|
| Landing y navegación pública | Conservados | Frontend local activo. La landing no registra actividad académica. |
| Inicio de sesión | BFF y backend local implementados | No se puede confirmar login: backend y PostgreSQL no están ejecutándose aquí. |
| Registro y aceptación legal | BFF, validación de aceptación y esquema candidato implementados | La ruta de registro responde `503` sin laboratorio y aviso vigente. |
| Aprendizaje, dilemas y evaluaciones | BFF y vistas conectadas | Requieren sesión, permisos y catálogo en PostgreSQL. |
| Administración | BFF y operaciones de backend | Requiere cuenta administrativa existente y capacidades válidas. |
| Demo visual | Rutas aisladas `/demo/*` | Solo datos sintéticos; nunca es una cuenta real. |

Las pruebas unitarias y E2E usan respuestas simuladas para varios flujos. Las comprobaciones de PostgreSQL anteriores usaron un clúster temporal aislado; no verifican la base ni la red de este espacio. El modo de autenticación local está restringido al laboratorio de desarrollo y la migración v2.2 permanece candidata.

## Requisitos que faltan para uso real

- Conectar una base PostgreSQL autorizada, persistente y respaldada; revisar y aprobar la migración candidata antes de aplicarla.
- Configurar los pools y secretos mediante el gestor de secretos del entorno de ejecución, con TLS y roles mínimos.
- Proporcionar el aviso institucional vigente y finalidades aprobadas; sin ellos el registro debe seguir detenido.
- Definir y operar verificación del correo, recuperación de acceso y activación administrativa.
- Ejecutar las pruebas integrales con dos cuentas autorizadas, cierre de sesión, acceso y aislamiento; después desplegar y revisar seguridad y monitoreo.

No se ha desplegado a Vercel o Render ni se ha aprobado el uso con personas reales. Las pruebas locales y los mocks no sustituyen esa configuración.
