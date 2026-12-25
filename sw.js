const digest='f99dfbec309ed431fdb95b09daddacc072f94cbb00c276810d62adae5e6778d7'
const prefix='everloom:'+self.registration.scope+':'
const version=prefix+digest
const page=new URL('index.html',self.registration.scope).href

// Refuse incomplete uploads. Let the old worker finish serving open tabs.
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const exact=async(url,options)=>{
    const response=await fetch(url,options)
    if(!response.ok) throw Error('Page unavailable')
    const hash=await crypto.subtle.digest('SHA-256',await response.clone().arrayBuffer())
    const actual=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')
    if(actual!==digest) throw Error('Incomplete build')
    return response
  }
  // The visitor has usually just downloaded this very page. Take that copy from
  // the browser's cache when its bytes match, and only otherwise download it.
  let response
  for(const url of [self.registration.scope,page]){
    response??=await exact(url,{cache:'only-if-cached',mode:'same-origin'}).catch(()=>undefined)
  }
  response??=await exact(page,{cache:'no-store'})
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
