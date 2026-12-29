# FantasyForge · TEKLAB

**Web 1.3** · [Generador público y presupuesto IA](docs/web-1.3.md). Connect está disponible solo en Studio privado.

[Generador web](https://fantasyforge.teklabtools.com/) · [Documentación en inglés](README.md)

Genera textos en inglés sin descargar modelos. Selecciona universo, cantidad y perfil. En ajustes avanzados escribe una semilla y pulsa Generar para repetir la selección. Bloquea componentes o pulsa Variar para conservar el protagonista. Sorpréndeme tiene en cuenta valoraciones, rechazos y favoritos del navegador. Exporta el historial antes de borrar los datos.

![FantasyForge en escritorio](docs/web-13.png)

[Vista móvil](docs/mobile-13.png) · [Estilos](https://fantasyforge.teklabtools.com/estilos) · [NOCTILVA](https://noctilva.com/)

## Prueba reproducible

Escribe «dos dragones rojos sobre montañas nevadas», selecciona SDXL, Cinemático (cinematic), Bosque encantado y semilla 42. Pulsa Generar y exporta JSON. Repite con 43 y compara el encuadre. El diccionario conserva el original. Hay 40 universos, 20 colecciones, 61 técnicas y ocho ejercicios fotográficos. La semilla del texto es independiente del ruido de la imagen.

## Instalación

Cierra ComfyUI y ejecuta en custom_nodes

```sh
git clone https://github.com/davbarrio/ComfyUI-FantasyForge.git
```

Reinicia y busca TEKLAB. El nodo original conserva las dos salidas. Conecta los textos de Generator o Advanced a CLIP Text Encode. Variations recibe los metadatos y una semilla nueva. Batch devuelve listas. Viewer imprime el texto en la consola. FLUX deja el negativo vacío.

Prueba Ciudad flotante con SDXL y semilla 42. Los [ejemplos API](workflows) necesitan el nombre exacto de un checkpoint instalado. Se han comprobado sus conexiones por código. Queda pendiente su ejecución en hardware. La integración privada de [NOCTILVA](https://noctilva.com/) no se distribuye.

![Interfaz móvil](docs/390.png)

MIT se propone para revisión del propietario. No se ha incorporado una licencia.
Consulta el [contrato de enlaces NOCTILVA v1](docs/noctilva.md) y el [vocabulario JSON](site/noctilva-v1.json).

## 1.1 · [Generación privada opcional y recuperación de lotes](docs/connect.md)

## Actualización y recuperación

Guarda el historial y los workflows antes de actualizar. Usa git pull --ff-only en el nodo con ComfyUI cerrado. Conserva el commit previo para reinstalarlo en una carpeta limpia si falla el arranque.
