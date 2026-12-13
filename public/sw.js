const version='oktris-BUILD_ID'
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 const html=await fetch('./',{cache:'reload'})
 const assets=[...(await html.clone().text()).matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]).filter(url=>!url.startsWith('#'))
 await cache.addAll([...new Set([...assets,'./small.png'])])
 await cache.put('./',html)
})())
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('oktris-')&&k!==version).map(k=>caches.delete(k)))))
self.onfetch=e=>e.respondWith(caches.open(version).then(async cache=>await cache.match(e.request.mode==='navigate'?'./':e.request)||fetch(e.request)))
