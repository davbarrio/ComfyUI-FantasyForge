# Publicación de FantasyForge

El sitio fuente está en site/. La instalación de producción utiliza también el empaquetador externo de TEKLAB, con sus módulos de privacidad y los parámetros de medición verificados. No publicar directamente site/, reutilizar artefactos antiguos ni regenerar las páginas a partir de plantillas anteriores.

En la estación de despliegue, desde la raíz limpia, ejecutar:

```
python -B ops/publish.py build
python -B ops/publish.py preview
python -B ops/publish.py production
```

El último paso necesita main actualizado, acceso a origin y la sesión de Wrangler. El proceso comprueba la presencia del rediseño, las recetas, los enlaces y los recursos de la compilación. Crea un paquete limpio con los archivos del repositorio y el complemento privado. Solo las cinco rutas editoriales usan la función que agrega una CSP con un nonce por respuesta. El generador, las páginas legales, las consultas y las direcciones con fragmentos no activan el módulo de anuncios.

Verificar en el dominio final la cabecera CSP, el nonce, el emisor de ads.txt, un rechazo, una aceptación y una retirada en sesiones de prueba aisladas. No pulsar anuncios. Una descarga del script no demuestra aprobación de la cuenta ni entrega de inventario. Revisar la respuesta del beacon de Cloudflare y la consulta agregada por separado. GA4 requiere su propia configuración y consentimiento.

El servicio de caché consulta primero la red y elimina las versiones anteriores de FantasyForge al activarse. Después de cambiar los recursos que utilizan los lanzadores locales, revisar las huellas SHA-256 sin sustituir el resto del paquete de escritorio.
