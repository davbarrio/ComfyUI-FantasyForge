for(const q of document.querySelectorAll('blockquote')){
 let b=q.nextElementSibling
 if(!b?.hasAttribute('data-copy')){b=document.createElement('button');b.textContent=document.documentElement.lang==='es'?'Copiar':'Copy';q.after(b)}
 b.onclick=async()=>{try{await navigator.clipboard.writeText(q.textContent);b.textContent='✓ OK';dispatchEvent(new CustomEvent('forge-action',{detail:'copy'}))}catch{getSelection().selectAllChildren(q)}}
}