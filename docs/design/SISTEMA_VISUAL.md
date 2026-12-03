# Sistema visual y rutas

La landing existente conserva el encabezado, la presentación de Warry, las áreas temáticas, el caso interactivo, la llamada a registro y el enlace de privacidad. El resto de vistas se mantiene en sus rutas; retirar el formulario simulado de acceso no elimina el recorrido visual, que está separado bajo `/demo`.

| Ruta | Comportamiento actual |
|---|---|
| `/` | Landing y caso interactivo del frontend. El contenido de esta página no se guarda como actividad de una cuenta. |
| `/modulos` | Catálogo consultado mediante el backend cuando hay sesión y permisos. |
| `/acceso` | Formulario real de correo y contraseña; comunica errores si el BFF o el backend no están disponibles. |
| `/registro` | Flujo real de laboratorio: aviso vigente, decisiones requeridas, aceptación de aviso y términos, cuenta pendiente. Se bloquea si falta un servicio o aviso vigente. |
| `/privacidad`, `/privacidad/aviso`, `/cuenta/aviso` | Lectura de avisos servidos por backend. No se presenta el aviso sintético como texto institucional. |
| `/dashboard`, `/aprendizaje`, `/aprendizaje/{id}`, `/aprendizaje/leccion/{id}`, `/dilemas`, `/evaluaciones` | Vistas conectadas a las APIs del backend; requieren sesión, permisos y contenido disponible. |
| `/administracion`, `/administracion/usuarios`, `/administracion/dilemas` | Herramientas conectadas sujetas a capacidades autorizadas por backend. |
| `/demo/*` | Escenarios y formularios exclusivamente sintéticos; no persisten datos ni otorgan permisos. |

La disponibilidad visual de una ruta no significa que la API o la base estén configuradas. Los accesos directos a vistas protegidas se validan en backend; ocultar un enlace en la interfaz no sustituye autorización.
