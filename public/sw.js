// 기존 버전의 서비스 워커도 새 설치 과정을 시작할 수 있도록 기본 URL을 유지한다.
const requested=new URL(self.location.href).searchParams.get('v')
const prefix='oktris-'
let version=requested
self.oninstall=event=>event.waitUntil((async()=>{
 const html=await fetch('./?build='+(requested||Date.now()),{cache:'no-store'})
 if(!html.ok)throw Error('게임 페이지를 받지 못했습니다.')
 const text=await html.clone().text()
 const build=text.match(/name="oktris-version" content="([a-z0-9]+)"/)?.[1]
 if(!build||requested&&requested!==build)throw Error('배포 파일의 버전이 다릅니다.')
 version=build
 const cache=await caches.open(prefix+version)
 const assets=[...text.matchAll(/(?:href|src|poster)="([^"]+)"/g)].map(m=>m[1]).filter(url=>!url.startsWith('#'))
 await cache.addAll([...new Set([...assets,'./small.png','./Jua.woff2'])].map(url=>new Request(url,{cache:'reload'})))
 await cache.put('./',html)
 await self.skipWaiting()
})())
self.onactivate=event=>event.waitUntil((async()=>{
 await self.clients.claim()
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==prefix+version).map(k=>caches.delete(k)))
})())
self.onfetch=event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||new URL(req.url).pathname.endsWith('/version.json'))return
 event.respondWith((async()=>{
  const key=req.mode==='navigate'?'./':req
  const cached=version?await (await caches.open(prefix+version)).match(key):await caches.match(key)
  // Safari가 오프라인에서 요청한 영상 구간만 돌려준다.
  const range=req.headers.get('Range')?.match(/^bytes=(\d+)-(\d*)$/)
  if(cached&&range&&cached.headers.get('Content-Type')?.startsWith('video/')){
   const file=await cached.blob()
   const start=Number(range[1]),end=Math.min(Number(range[2]||file.size-1),file.size-1)
   if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+file.size}})
   return new Response(file.slice(start,end+1),{status:206,headers:{
    'Content-Type':file.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
    'Content-Range':'bytes '+start+'-'+end+'/'+file.size
   }})
  }
  return cached||fetch(req)
 })())
}
