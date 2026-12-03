# Pruebas y pendientes

Requiere Node.js 24.15 o posterior. Ejecuta npm ci, npm run typecheck, npm run lint, npm test, npm run build y npm run test:e2e -- --workers=1. Playwright necesita Chromium (npx playwright install chromium) o PLAYWRIGHT_CHROME_PATH apuntando a Chrome.

## Resultado actual

- Frontend: 17 archivos de pruebas unitarias y 36 pruebas pasaron; typecheck, lint y build pasaron.
- E2E: el recorrido demo, landing responsiva, rutas protegidas, privacidad, separación de demo respecto del acceso real y revisión axe mostraron 10 casos aprobados. Tres pruebas quedaron omitidas por configuración de entorno. Playwright se quedó activo después de mostrar los resultados y hubo que interrumpirlo; esta ejecución no se considera cierre limpio de toda la suite. La prueba E2E enfocada de separación de demo pasó.
- Backend: 44 pruebas pasaron y 20 se omitieron por depender de otras bases o servicios. Tres comprobaciones de autenticación consultaron un PostgreSQL temporal aislado.
- La migración v2.2 y la propuesta de activación se aplicaron a una base temporal desechable. No se migró ni se consultó una base real.

Las pruebas de componentes usan respuestas simuladas. E2E sirve la aplicación con LAWWARE_DEMO=1 para verificar que el material visual quede aislado: /acceso y /registro siguen presentando las rutas reales. Ninguna prueba crea cuentas de personas ni acredita persistencia real.

## Pendientes de integración

No hay PostgreSQL ni backend escuchando en este espacio. La ruta /api/lab-registration responde 503 hasta configurar el laboratorio y servir un aviso vigente desde la base. La migración v2.2 es candidata; el aviso disponible es sintético y no está aprobado para recolección. Las cuentas nuevas requieren activación administrativa y no se verifica la propiedad del correo. No hay despliegue ni aprobación para uso con personas reales.

Los resultados históricos de noviembre y las pruebas anteriores con Auth0 se conservan como evidencia de esa etapa; no describen el flujo actual de correo y contraseña. Consulte [arquitectura actual](../architecture/ARQUITECTURA.md) y [el informe de autenticación local](../../../LawWare-context/reports/AUTENTICACION_LOCAL_2026-12-02.md).
