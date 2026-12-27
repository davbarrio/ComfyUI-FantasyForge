# NOCTILVA → FantasyForge · v1

Las fichas públicas enlazan a [FantasyForge](https://fantasyforge.teklabtools.com/). La versión inglesa acepta el mismo contrato en /en. El [vocabulario JSON](../site/noctilva-v1.json) está disponible también [en producción](https://fantasyforge.teklabtools.com/noctilva-v1.json). Los mapas relacionan identificadores de URL con valores del catálogo. Las listas contienen los valores válidos. Respeta las minúsculas.

## Ejemplo de configuración

```json
{
  "source": "noctilva",
  "v": "1",
  "theme": "enchanted-forest",
  "style": "cinematic",
  "light": "moonlight",
  "mood": "mysterious",
  "palette": "blue-violet",
  "composition": "wide",
  "fantasy": 85,
  "realism": 30,
  "aspect": "16:9",
  "ref": "arbol-violeta"
}
```

[Probar el ejemplo](https://fantasyforge.teklabtools.com/?source=noctilva&v=1&theme=enchanted-forest&style=cinematic&light=moonlight&mood=mysterious&palette=blue-violet&composition=wide&fantasy=85&realism=30&aspect=16%3A9&ref=arbol-violeta)

## Generar el enlace desde una ficha

Construye el objeto anterior solo con metadatos creativos públicos. Para la etiqueta de enlace utiliza un texto como «Crear una escena inspirada en esta obra».

```js
const url = new URL('https://fantasyforge.teklabtools.com/')
for (const key of ['source','v','theme','style','light','mood','palette','composition','fantasy','realism','aspect','ref']) {
  if (config[key] != null) url.searchParams.set(key, String(config[key]))
}
link.href = url.href
link.rel = 'noreferrer'
```

## Validación

- Todos los campos son opcionales. Se recomienda incluir source y v. Si cualquiera se repite o tiene un valor desconocido, se abre el generador normal. Sin source, hace falta al menos un campo creativo válido o una referencia válida.
- Se omiten campos desconocidos, repetidos o inválidos. El límite de la consulta es 2048 caracteres. Con origen válido y sin tema reconocido se usa Enchanted forest. Una luz incompatible se sustituye por una válida para el mundo.
- fantasy y realism son enteros decimales de 0 a 100 sin ceros iniciales. Un estilo explícito tiene prioridad sobre realism. aspect fija la orientación del texto, sin establecer dimensiones de imagen.
- ref debe corresponder a una obra de la lista pública. Se recomienda el identificador corto. También se aceptan la ruta exacta /obra/IDENTIFICADOR/ y la URL absoluta con https://noctilva.com y esa ruta. Nunca se redirige automáticamente. Para nuevas fichas, actualizar ref desde las rutas públicas del sitemap y ejecutar `node tests/noctilva.mjs`.
- La visita crea un prompt SDXL con semilla nueva. Crear otra variación recupera la configuración del enlace. Variar conserva el protagonista actual. El historial permanece local.
- No añadir nombres, texto libre, identificadores personales, semillas privadas ni prompts. Una URL puede figurar en historiales y registros HTTP aunque la aplicación ignore sus campos. El sitio usa canonical sin consulta, omite el referente saliente y excluye las visitas con parámetros de la medición TEKLAB.
