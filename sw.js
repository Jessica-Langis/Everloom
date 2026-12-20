const digest='e9ed35d9744f58d3539d45d7b17450ef205740820df7f873de2b6547c16b1d2d'
const prefix='everloom:'+self.registration.scope+':'
const version=prefix+digest
const page=new URL('index.html',self.registration.scope).href

// Refuse incomplete uploads. Let the old worker finish serving open tabs.
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const response=await fetch(page,{cache:'no-store'})
  if(!response.ok) throw Error('Page unavailable')
  const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
  const actual=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
  if(actual!==digest) throw Error('Incomplete build')
  await (await caches.open(version)).put(page,response)
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==version) await caches.delete(key)
  }
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  url.search=''
  if(event.request.mode!=='navigate'||![page,self.registration.scope].includes(url.href)) return
  event.respondWith((async()=>{
    const cache=await caches.open(version)
    return await cache.match(page) || fetch(event.request)
  })())
})
