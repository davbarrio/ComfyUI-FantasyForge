// This companion observes the existing CMP. It never creates a second CMP.
export const paths=["/guia", "/paisajes", "/comfyui", "/sdxl", "/flux", "/negativos", "/miniaturas", "/iluminacion", "/ejemplos", "/perfiles", "/prompt-writing", "/landscapes", "/comfyui-prompts", "/sdxl-guide", "/flux-guide", "/negative-prompts", "/tiny-worlds", "/cinematic-light", "/fantasy-examples", "/model-comparison"]
export function permitted(t,ok){
 return ok===true && t?.cmpStatus==='loaded' && t.cmpId===300 &&
  t.tcfPolicyVersion===5 && t.gdprApplies===true && t.isServiceSpecific===true &&
  ['tcloaded','useractioncomplete'].includes(t.eventStatus) &&
  typeof t.tcString==='string' && !!t.tcString.trim() && t.vendor?.consents?.[755]===true &&
  [1,2,7,9,10].every(id=>t.purpose?.consents?.[id]===true)
}
export function attachAds(){
 const origin='https://fantasyforge.teklabtools.com'
 const url=location.href
 const nonce=document.querySelector('script[src="/consent.mjs"]')?.nonce
 if(window!==top || url!==origin+location.pathname ||
    !window.googlefc?.callbackQueue || window.ffAdsRegistered)return
 let bus
 try{bus=new BroadcastChannel('fantasyforge-ad-revocation')}catch{return}
 window.ffAdsRegistered=true
 let loaded=false,ready=false,blocked=false
 const stop=()=>{
  blocked=true
  if(loaded){loaded=false;location.reload()}
 }
 bus.onmessage=e=>{if(e.data==='withdraw')stop()}
 for(const change of ['hashchange','popstate'])addEventListener(change,stop)
 addEventListener('pageshow',e=>{if(e.persisted&&loaded)stop()})
 window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{
  if(ready||typeof window.__tcfapi!=='function')return
  ready=true
  window.__tcfapi('addEventListener',2,(t,ok)=>{
   if(ok&&t?.eventStatus==='cmpuishown')return
   if(!permitted(t,ok)||location.href!==url){
    if(ok&&t?.eventStatus==='useractioncomplete')bus.postMessage('withdraw')
    if(loaded)stop()
    return
   }
   if(t.eventStatus==='useractioncomplete')blocked=false
   if(!nonce||!paths.includes(location.pathname)||blocked||loaded||
      document.querySelector('script[src*="adsbygoogle.js?client="]'))return
   const script=document.createElement('script')
   script.nonce=nonce
   script.async=true
   script.crossOrigin='anonymous'
   script.referrerPolicy='origin'
   script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9871351165731701'
   loaded=true
   document.head.append(script)
  })
 }})
}
