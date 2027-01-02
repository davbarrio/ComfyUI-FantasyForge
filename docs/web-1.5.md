# FantasyForge web 1.5

El atlas contiene 71 parejas de derivados WebP creados por [NOCTILVA](https://noctilva.com/). La autorización editorial de esta entrega cubre exclusivamente esas 142 imágenes. Los ejemplos y los textos alternativos son descripciones nuevas. Las imágenes recrean estilos mediante IA.

## Mantenimiento

Desde la raíz, ejecuta `python -B ops/import_atlas.py <zip-autorizado>` para restaurar los derivados. Se comprueba la huella del paquete autorizado, la lista exacta de estilos, los contenedores VP8, las dimensiones y la unicidad de los archivos. El proceso escribe solo los derivados, el mapa público y un inventario local de integridad. La decodificación completa se valida en navegador. No se necesita el paquete para construir el sitio desde Git.

El contrato de `atlas.json` sigue asociando el identificador de estilo a una ruta. Se usa la variante mini en los selectores y la web en las fichas y ampliaciones. El service worker almacena miniaturas a medida que se consultan. `atlas-notes.json` aporta dimensiones, descripciones ES/EN y nueve lecciones adicionales en orden estable. Se conservan las 92 lecciones y sus índices anteriores. La ficha de fauna se reutiliza. No reordenar las nueve ampliaciones referenciadas por los enlaces de aplicación.

Construye con `python -B ops/publish.py build` y valida con `python -B tests/atlas150.py`. Comprueba en vista previa los dos generadores, la recuperación del texto anterior y el sitemap. Se mantienen los [contratos de 1.4](web-1.4.md). La navegación y la selección no requieren inferencias.

Para revertir, restaura el despliegue de Pages 4d75fcea y revierte el commit de 1.5 en una rama de revisión hasta recuperar d7e0029. Verifica los lanzadores con sus copias correspondientes y la renovación de la caché.
