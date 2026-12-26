# FantasyForge · TEKLAB

Offline English fantasy prompt generator for ComfyUI. Spanish controls. No API keys, model downloads or extra dependencies. Version 0.1.0.

## Instalación

Copia la carpeta ComfyUI-FantasyForge dentro de ComfyUI/custom_nodes. Comprueba que __init__.py está directamente dentro de ComfyUI-FantasyForge. Reinicia ComfyUI y busca FantasyForge en TEKLAB.

## Primera escena

1. Abre tu flujo SDXL normal y añade FantasyForge.
2. En cada CLIP Text Encode convierte el campo text en entrada si todavía no aparece el conector.
3. Conecta positive al text del codificador positivo y negative al del negativo. Conserva las conexiones CLIP y KSampler existentes.
4. Selecciona Ferrocarril astral y semilla 42. Fija la semilla del nodo y cambia solo el estilo para mantener el tema, la luz y el encuadre del texto. Para comparar imágenes fija también la semilla del KSampler. La composición visual puede variar.
5. Usa increment en la semilla del nodo para variar el texto en una cola. Las combinaciones pueden repetirse. Escribe detalles extra en inglés o deja el negativo vacío si tu flujo lo requiere.

18 escenas originales × 5 estilos × 5 luces × 4 encuadres. Para ampliar el catálogo edita WORLDS en __init__.py y reinicia.

Pruebas locales con Python 3 desde esta carpeta: python test_node.py. Pendiente de validación dentro de ComfyUI.
