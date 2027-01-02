# FantasyForge web 1.4

La traducción clásica de ideas y exclusiones funciona en el dispositivo y conserva el original. Combina el catálogo y el léxico con reglas de concordancia, orden y protección de sintaxis. Los fragmentos señalados se conservan. Los nombres, homónimos y frases libres requieren revisión. La vista previa del navegador solo se ofrece si el par ES→EN ya está disponible. Su resultado no altera semillas ni lotes.

Al escribir se descartan ajustes heredados de NOCTILVA. Se pueden restaurar con el botón de inspiración. «Traducir y mejorar con IA» prepara la idea en el formulario de Gemma. Solo el envío explícito con consentimiento y Turnstile pide una generación. Se mantienen los límites y la confirmación de entrega de [1.3](web-1.3.md).

## Verificación y reversión

Ejecutar `node tests/translation.mjs` y `python -B ops/publish.py build`. En 170 casos de regresión, 5542459 coincidió con 55 referencias, la PR aislada con 58 y 1.4 con 170, incluidos cinco casos de conservación de términos desconocidos. Es una prueba de desarrollo, sin estimación de precisión general. La integración IA se prueba con respuestas guardadas y simuladas.

Validar primero con `python -B ops/publish.py preview`. Para revertir, restaurar el despliegue de Pages 9fa5dae1-5570-4e24-a16b-b9a5fb8f32f3 y revertir el merge de 1.4 respecto al primer padre en una rama de revisión. Comprobar la actualización del service worker y el modo sin conexión. Conservar configuración y bindings.
