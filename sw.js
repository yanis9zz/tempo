// Cache only the anonymous, standalone document. Never cache tunnels, accounts or API calls.
const home=new URL('./',self.location.href).href
const bucket='tempo-public-v2'
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(bucket)
 await cache.add(new Request(home,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(Promise.all([caches.delete('tempo-public-v1'),self.clients.claim()])))
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url)
 if(req.mode!=='navigate'||req.method!=='GET'||u.origin+u.pathname!==home)return
 event.respondWith((async()=>{
  const cache=await caches.open(bucket)
  try{
   const res=await fetch(req)
   if(res.ok&&!res.redirected&&res.headers.get('content-type')?.includes('text/html')){
    try{await cache.put(home,res.clone())}catch{}
    return res
   }
   return (await cache.match(home))||res
  }catch{return (await cache.match(home))||Response.error()}
 })())
})
