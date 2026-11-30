# Flujo de privacidad y aceptación para registro

1. Consultar el aviso simplificado vigente y registrar su presentación antes de mostrar las decisiones.
2. Solicitar una elección explícita por cada finalidad que requiera consentimiento. No preseleccionar aceptación; el rechazo de una finalidad opcional no bloquea el registro académico.
3. Después de confirmar las decisiones, pedir por separado que la persona indique que leyó y acepta el aviso de privacidad y los Términos y Condiciones de uso.
4. Mantener la aceptación en una cookie HttpOnly firmada, ligada a la sesión de prerregistro y a las versiones exactas de ambos documentos. La cookie vence junto con la sesión provisional, a las 24 horas.
5. Solo entonces permitir continuar a Auth0. Al volver, comprobar la firma y las versiones antes de llamar al backend para vincular la identidad verificada. El backend exige además `acepta_legal: true` y vincula usando el `sub` verificado.
6. Confirmar estado y permisos del backend antes de abrir el dashboard. No asignar roles desde el navegador.

La aceptación firmada se usa como una barrera temporal del flujo; no se guarda como evidencia jurídica permanente en la base de datos. La presentación del aviso y las decisiones por finalidad mantienen su persistencia canónica separada. La demo `/demo/registro/aviso` usa datos sintéticos y no acredita una operación real.

## Estado de esta fase

El registro sigue limitado al laboratorio integrado local. No habilitarlo en producción ni tratar estas comprobaciones como validación legal o aprobación de despliegue. La prueba de una identidad nueva con Auth0 real queda pendiente; las pruebas automatizadas simulan el backend y verifican el bloqueo de la vinculación cuando falta una aceptación válida.
