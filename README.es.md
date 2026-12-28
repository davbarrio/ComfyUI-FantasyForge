# FantasyForge · TEKLAB

**Web 1.2** · [Generador público y presupuesto IA](docs/web-1.2.md). Connect está disponible solo en Studio privado.

[Generador web](https://fantasyforge.teklabtools.com/) · [Documentación en inglés](README.md)

Genera textos en inglés sin descargar modelos. Selecciona universo, cantidad y perfil. En ajustes avanzados escribe una semilla y pulsa Generar para repetir la selección. Bloquea componentes o pulsa Variar para conservar el protagonista. Sorpréndeme tiene en cuenta valoraciones, rechazos y favoritos del navegador. Exporta el historial antes de borrar los datos.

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
