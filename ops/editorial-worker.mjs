import {api} from './ai.mjs'
const origin='https://fantasyforge.teklabtools.com'
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname
  if(path.startsWith('/api/'))return api(request,env)
  if(path.startsWith('/events/')){
   const ok=request.method==='POST'&&request.headers.get('Origin')===origin&&/^\/events\/(classic|ai|mode-classic|mode-ai|style|gallery|copy|variation|download|favorite|quota|noctilva)$/.test(path)
   return new Response(null,{status:ok?204:403,headers:{'Cache-Control':'no-store'}})
  }
  const res=await env.ASSETS.fetch(request)
  const url=new URL(request.url)
  if(request.method!=='GET'||res.status!==200||url.search||
     url.origin!=='https://fantasyforge.teklabtools.com'||
     !/^\/(guia|paisajes|comfyui|sdxl|flux|negativos|miniaturas|iluminacion|ejemplos|perfiles|prompt-writing|landscapes|comfyui-prompts|sdxl-guide|flux-guide|negative-prompts|tiny-worlds|cinematic-light|fantasy-examples|model-comparison)$/.test(url.pathname)||
     !res.headers.get('content-type')?.includes('text/html'))return res
  const nonce=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24))))
  const response=new HTMLRewriter().on('script',{
   element(tag){tag.setAttribute('nonce',nonce)}
  }).transform(res)
  response.headers.set('Content-Security-Policy',[
   "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'",
   "form-action 'none'", "upgrade-insecure-requests",
   "script-src 'nonce-"+nonce+"' 'strict-dynamic' 'unsafe-eval'"
  ].join('; '))
  response.headers.set('Cache-Control','private, no-store')
  response.headers.delete('etag')
  response.headers.delete('last-modified')
  return response
 }
}
