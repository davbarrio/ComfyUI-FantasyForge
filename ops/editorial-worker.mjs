// Pages invokes this only for the editorial paths in _routes.json.
export default {
 async fetch(request,env){
  const res=await env.ASSETS.fetch(request)
  const url=new URL(request.url)
  if(request.method!=='GET'||res.status!==200||url.search||
     url.origin!=='https://fantasyforge.teklabtools.com'||
     !/^\/(guia|sdxl|flux|comfyui|ejemplos)$/.test(url.pathname)||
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
