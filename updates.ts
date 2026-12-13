export function watchUpdates(idle:()=>boolean){
 const current=document.querySelector<HTMLMetaElement>('meta[name=oktris-version]')?.content
 if(!current||!('serviceWorker' in navigator))return
 const sw=navigator.serviceWorker
 let checking=false
 function refresh(){
  const active=sw.controller
  const version=active&&new URL(active.scriptURL).searchParams.get('v')
  if(version&&version!==current&&idle())location.reload()
 }
 async function check(){
  if(checking||document.hidden||!navigator.onLine)return
  checking=true
  try{
   const response=await fetch('./version.json?t='+Date.now(),{cache:'no-store'})
   if(!response.ok)return
   const {version}=await response.json()
   if(!/^[a-z0-9]+$/.test(version))return
   const url=new URL('./sw.js?v='+version,location.href).href
   if(sw.controller?.scriptURL!==url)await sw.register(url,{updateViaCache:'none'})
   else refresh()
  }catch{
   // 네트워크가 돌아오면 기존 캐시를 유지한 채 다시 확인한다.
  }finally{checking=false}
 }
 sw.addEventListener('controllerchange',refresh)
 window.addEventListener('online',check)
 document.addEventListener('visibilitychange',check)
 setInterval(check,30000)
 void check()
 return refresh
}
