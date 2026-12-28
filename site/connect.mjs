// No background probes. Only the local, user-approved window receives selected text.
const local='http://127.0.0.1:8722'
export function connect(container,selection,t){
 if(window!==top || !['https://fantasyforge.teklabtools.com','http://127.0.0.1:8720','http://127.0.0.1:8721'].includes(location.origin))return
 const panel=document.createElement('details')
 panel.className='connect'
 const summary=document.createElement('summary')
 summary.textContent='FantasyForge Connect · '+t('Conectar mi equipo','Connect my computer')
 const help=document.createElement('p'),status=document.createElement('p'),row=document.createElement('div')
 row.className='row'
 status.setAttribute('role','status')
 help.textContent=t('Abre FantasyForge Connect en este ordenador. Comprueba el código en la ventana local y aprueba allí cada envío. Los modelos y las imágenes se quedan en tu equipo.','Start FantasyForge Connect on this computer. Check the code in the local window and approve each submission there. Models and images stay on your computer.')
 panel.append(summary,help,row,status)
 container.append(panel)
 let popup,port,paired=false,pending,code,timer
 function disconnect(){
  clearTimeout(timer);port?.postMessage({action:'close'});port?.close();port=null;paired=false;pending=null
  status.textContent=t('Sesión cerrada','Session closed')
 }
 function send(action){
  const {current,batch}=selection()
  const items=action==='single'?[current]:action==='batch'?batch:[]
  port.postMessage({action,items:items.map(({positive,negative,seed,profile})=>({positive,negative,seed,profile}))})
  popup.focus()
 }
 function open(action){
  if(paired&&popup&&!popup.closed){send(action);return}
  disconnect()
  pending=action
  popup=window.open(local+'/connect#'+(location.protocol==='https:'?'public':location.port),'_blank','popup,width=1150,height=850')
  if(!popup){status.textContent=t('Permite la ventana local para continuar','Allow the local window to continue');return}
  status.textContent=t('Esperando a Connect…','Waiting for Connect…')
  timer=setTimeout(()=>{if(!port)status.textContent=t('Inicia Connect en este ordenador y vuelve a intentarlo.','Start Connect on this computer and retry.')},6000)
 }
 window.addEventListener('message',e=>{
  if(e.origin!==local||e.source!==popup||e.data!=='ff-ready-v1'||port)return
  const channel=new MessageChannel()
  port=channel.port1
  code=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,'0')
  status.textContent=t('Compara y confirma en Connect · ','Compare and confirm in Connect · ')+code
  port.onmessage=({data})=>{
   if(data==='close'){disconnect();return}
   if(data!==code||paired)return
   paired=true
   status.textContent=t('Equipo conectado · confirmación local obligatoria','Connected · local approval required')
   send(pending)
   clearTimeout(timer);timer=setTimeout(disconnect,30*60*1000)
  }
  popup.postMessage({type:'ff-pair-v1',code},local,[channel.port2])
 })
 addEventListener('pagehide',disconnect)
 for(const [id,es,en] of [['connect','Conectar mi equipo','Connect my computer'],['single','Generar en mi ComfyUI','Generate in my ComfyUI'],['batch','Enviar lote a mi ComfyUI','Send batch to my ComfyUI'],['queue','Ver cola y progreso','View queue and progress'],['gallery','Ver imágenes generadas','View generated images'],['close','Desconectar','Disconnect']]){
  const button=document.createElement('button')
  button.type='button';button.textContent=t(es,en);button.dataset.connect=id
  button.onclick=()=>id==='close'?disconnect():open(id)
  row.append(button)
 }
}
