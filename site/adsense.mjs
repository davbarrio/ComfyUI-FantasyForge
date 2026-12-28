// Only static editorial routes. Google CMP and a positive TCF decision are required.
const paths=['/guia','/comfyui','/sdxl','/flux','/ejemplos']
export function permitted(t,ok){
 return ok===true && t?.cmpStatus==='loaded' && t.cmpId===300 &&
  t.tcfPolicyVersion===5 && t.gdprApplies===true && t.isServiceSpecific===true &&
  ['tcloaded','useractioncomplete'].includes(t.eventStatus) &&
  !!t.tcString?.trim() && t.vendor?.consents?.[755]===true &&
  [1,2,7,9,10].every(id=>t.purpose?.consents?.[id]===true)
}
export function attachAds(){
 const origin='https://fantasyforge.teklabtools.com'
 if(window!==top || !paths.includes(location.pathname) || location.href!==origin+location.pathname ||
    !window.googlefc?.callbackQueue || window.ffAdsRegistered)return
 window.ffAdsRegistered=true
 let loaded=false
 const stop=()=>{
  if(loaded){loaded=false;location.reload()}
 }
 window.googlefc.callbackQueue.push({CONSENT_API_READY:()=>{
  if(typeof window.__tcfapi!=='function')return
  window.__tcfapi('addEventListener',2,(t,ok)=>{
   if(t?.eventStatus==='cmpuishown')return
   if(!permitted(t,ok)||location.href!==origin+location.pathname){stop();return}
   if(loaded||document.querySelector('script[src*="adsbygoogle"]'))return
   const script=document.createElement('script')
   script.async=true
   script.crossOrigin='anonymous'
   script.referrerPolicy='origin'
   script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9871351165731701'
   loaded=true
   document.head.append(script)
  })
 }})
}
