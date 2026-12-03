# LawWare Frontend

Interfaz de LawWare con Next.js App Router, React y TypeScript. La landing y las vistas académicas, de dilemas y administración se conservaron; las rutas `/demo` son escenarios visuales aislados y no representan cuentas, permisos ni operaciones persistentes.

## Rutas

- `/`: landing con presentación del proyecto, áreas temáticas y caso interactivo.
- `/acceso`: formulario real de correo y contraseña; requiere que el backend local de autenticación y PostgreSQL estén disponibles.
- `/registro`: flujo conectado al backend para consultar el aviso, guardar las decisiones aplicables, aceptar aviso y términos, y enviar la cuenta. Sin un aviso vigente o el backend configurado, el alta se detiene y muestra un error.
- `/dashboard`, `/aprendizaje`, `/dilemas`, `/evaluaciones` y `/administracion`: consumen las APIs protegidas del backend; requieren una sesión válida, permisos y datos existentes.
- `/privacidad` y `/privacidad/aviso`: consultan el aviso del backend; no sustituyen el texto institucional aprobado.
- `/demo/*`: recorrido visual sintético, disponible solo en desarrollo cuando `LAWWARE_DEMO=1`.

## Ejecución local

Requiere Node.js 24.15 o posterior y npm.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre `http://localhost:3000`. Sin backend y base configurados, podrás recorrer la landing y abrir las vistas, pero las operaciones reales mostrarán que el servicio no está disponible. `/acceso` y `/registro` ya no dependen de `LAWWARE_DEMO`.

Para iniciar el laboratorio integrado desde la carpeta que contiene los cuatro repositorios:

```powershell
.\LawWare-backend\scripts\start-local-lab.ps1 -Entorno integrado -Servicio todo
```

El script requiere un clúster PostgreSQL local ya inicializado en `_local\temporary\pg-local`, las bases/roles de laboratorio preparadas y puertos 3000, 3001 y 55439 libres. No crea el clúster ni usa el servicio PostgreSQL del sistema. La migración v2.2 es candidata local y no debe aplicarse a una base de producción sin revisión y autorización.

`LAWWARE_DEMO`, `LAWWARE_PRIVACY_LAB` y `LAWWARE_OPEN_ACADEMIC_REGISTRATION` están apagados en `.env.example`. El inicio integrado genera secretos aleatorios locales. No pegues contraseñas en el repositorio ni uses la configuración de laboratorio para datos de personas reales.

## Verificación

```powershell
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e -- --workers=1
```

Las pruebas unitarias cubren contratos y respuestas simuladas. Las pruebas E2E de interfaz usan datos sintéticos; no confirman una cuenta real ni sustituyen una ejecución completa con PostgreSQL y un aviso institucional vigente.

## Estado para uso real

Consulta el [estado técnico actual y los pendientes externos](../LawWare-context/reports/ESTADO_ACTUAL_2026-12-02.md) antes de habilitar una instancia para personas.

El acceso local está implementado, pero este repositorio no tiene conexión configurada a una base persistente ni una instancia activa del backend. La migración v2.2 sigue como candidata. Antes de incorporar personas se requieren una base autorizada y persistente, el aviso institucional vigente aprobado, configuración segura de secretos y transporte, verificación de correo y el flujo operativo de activación. Actualmente las cuentas nuevas quedan pendientes de activación y no reciben permisos académicos automáticamente. No hay despliegue ni aprobación de producción.

## Documentación

- [Arquitectura y estado de integración](docs/architecture/ARQUITECTURA.md)
- [Diseño y rutas](docs/design/SISTEMA_VISUAL.md)
- [Contratos de API](docs/api/CONTRATOS.md)
- [Flujo de privacidad](docs/FLUJO_PRIVACIDAD.md)
- [Pruebas y pendientes](docs/testing/PRUEBAS.md)
