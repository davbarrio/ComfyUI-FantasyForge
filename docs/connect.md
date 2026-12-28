# FantasyForge Connect 1.1 · prerelease

The free web generator works on its own. Private rendering requires a separately provisioned local companion on the browsing computer and an agent on the GPU computer. The public node alone does not install these services.

## Uso

1. Arranca Connect en ambos equipos. Usa el dominio oficial en el equipo que ejecuta el panel local y permite la ventana emergente. Si el navegador bloquea el salto a la ventana local, abre el generador local de Studio en el mismo equipo. No desactives la seguridad del navegador.
2. Genera 1, 5, 10, 25, 50 o 100 escenas. Recargar recupera el último lote, la posición y las ediciones si el navegador permite almacenamiento local. Exporta JSON para conservar una copia.
3. En el resultado elige Conectar mi equipo. Comprueba el código en las dos ventanas antes de vincular. La sesión dura 30 minutos. Enviar lote transfiere los textos y semillas al panel local. Allí selecciona checkpoint y revisa cada escena antes de aprobar. No hay envío automático al abrir un enlace.
4. El agente comprueba el inventario de ComfyUI. Solo admite SDXL y SD1.5 con las conexiones verificadas. Las plantillas API compatibles aportan el valor de denoise. Los grafos personalizados se enumeran sin ejecutar nodos arbitrarios. Comprueba la compatibilidad de cada LoRA y VAE con el modelo.
5. Pausa, reanuda o cancela tareas pendientes. Un reintento cambia la semilla. Un envío incierto queda bloqueado hasta localizarlo en ComfyUI. El agente no interrumpe trabajos activos ni libera modelos de terceros. La comprobación de inactividad no reserva la GPU frente a otros clientes.
6. La galería privada permite comparar dos resultados, guardar favoritos y recuperar ajustes. Solo la aprobación individual envía una copia sin metadatos de texto a la bandeja configurada. La publicación es independiente.

## Límites de confianza

La web abre una ventana de bucle local y valida origen y ventana antes de transferir un MessageChannel. El panel exige origen propio y token de sesión para operar. Usa únicamente equipos y cuentas de confianza, con intercambio SMB privado cifrado. No abras puertos externos. Las imágenes y la telemetría permanecen en la ventana local. La memoria opcional de Qwen incluye hasta dos ejemplos valorados o favoritos. Elimina los datos del sitio para borrar la copia web. La base local y las imágenes se conservan por separado.

La validación física de NVIDIA y el piloto manual están pendientes.
