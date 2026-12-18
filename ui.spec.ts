import {test,expect} from '@playwright/test'
test('화면 전환과 터치 조작',async({page})=>{
 test.setTimeout(60000)
 await page.goto('./')
 for(const [width,height] of [[402,874],[466,678],[951,669],[669,951],[874,402],[678,466]]){
  await page.setViewportSize({width,height})
  await expect(page.locator('dialog[aria-labelledby="title"]')).toBeVisible()
  await page.locator('#start').tap()
  await expect(page.locator('output')).toHaveText('0')
  const box=(await page.locator('.board > canvas:first-child').boundingBox())!
  expect(box.height).toBeGreaterThan(height*.75)
  expect(box.y+box.height).toBeLessThanOrEqual(height)
  for(const id of ['pause','hold','drop']){
   const button=(await page.locator('#'+id).boundingBox())!
   expect(button.x).toBeGreaterThanOrEqual(0)
   expect(button.x+button.width).toBeLessThanOrEqual(width)
   expect(button.y+button.height).toBeLessThanOrEqual(height)
   expect(button.x>=box.x+box.width||button.x+button.width<=box.x||button.y>=box.y+box.height||button.y+button.height<=box.y).toBe(true)
  }
  await page.locator('.board > canvas:first-child').tap()
  await page.locator('#hold').tap()
  await expect(page.locator('#hold')).toBeDisabled()
  await page.locator('#drop').tap()
  await expect(page.locator('#hold')).toBeEnabled()
  await page.screenshot({path:'test-results/'+width+'.png'})
 }
})
test('오프라인 재실행과 설정 저장',async({page,context})=>{
 await page.goto('./')
 await page.locator('summary').click()
 await page.locator('#left').check()
 await page.evaluate(async()=>{await navigator.serviceWorker.ready})
 await page.reload()
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await context.setOffline(true)
 await page.reload()
 await expect(page.locator('#start')).toBeVisible()
 await expect(page.locator('#left')).toBeChecked()
 await page.locator('#start').tap()
 await expect(page.locator('.board > canvas:first-child')).toBeVisible()
 await page.locator('#pause').tap()
 await expect(page.locator('h1')).toHaveText('일시정지')
})
test('주아체 표시와 네 줄 동시 제거 연출',async({page})=>{
 await page.addInitScript(()=>{
  const random=Math.random
  let count=0
  Math.random=()=>count++<13?0:random()
 })
 await page.setViewportSize({width:402,height:874})
 await page.goto('./')
 await page.evaluate(()=>document.fonts.ready)
 expect(await page.evaluate(()=>document.fonts.check('24px Jua','게임 시작'))).toBe(true)
 await page.screenshot({path:'test-results/home.png'})
 await expect(page.locator('#openDance, #studio')).toHaveCount(0)
 await expect(page.locator('.board #dance')).toHaveCount(1)
 await page.tap('#start')
 await expect(page.locator('output')).toHaveText('0')
 for(let col=0;col<10;col++){
  await page.keyboard.press('ArrowUp')
  for(let i=0;i<Math.abs(col-3);i++)await page.keyboard.press(col<3?'ArrowLeft':'ArrowRight')
  if(col===9)await page.screenshot({path:'test-results/before.png'})
  await page.keyboard.press('Space')
 }
 await expect(page.locator('#score')).toHaveText('001850')
 await expect(page.locator('output')).toHaveText('✦ 4줄 +1850 ✦')
 await expect(page.locator('.flying')).toHaveCount(40)
 await page.waitForTimeout(280)
 await page.screenshot({path:'test-results/clear.png'})
 await expect(page.locator('.flying')).toHaveCount(0)
 await expect(page.locator('#dance')).toBeVisible()
 await page.tap('#hold')
 await expect(page.locator('#hold')).toBeEnabled()
 await page.screenshot({path:'test-results/dance.png'})
 await expect(page.locator('#dance')).toBeHidden({timeout:6500})
 await page.tap('#hold')
 await expect(page.locator('#hold')).toBeDisabled()
})

test('서로 다른 악당이 한 줄을 완성한 뒤에도 조작 가능',async({page})=>{
 await page.addInitScript(()=>{
  const picks=[0,.75,0]
  const random=Math.random
  Math.random=()=>picks.shift()??random()
 })
 await page.setViewportSize({width:402,height:874})
 await page.goto('./')
 await page.tap('#start')
 await expect(page.locator('output')).toHaveText('0')
 for(const offset of [-3,0,3]){
  for(let i=0;i<Math.abs(offset);i++)await page.keyboard.press(offset<0?'ArrowLeft':'ArrowRight')
  await page.keyboard.press('Space')
 }
 await expect(page.locator('.flying')).toHaveCount(10)
 await expect(page.locator('#dance')).toBeHidden()
 await expect(page.locator('#score')).toHaveText('000100')
 await page.waitForTimeout(320)
 await page.screenshot({path:'test-results/flight.png'})
 await page.tap('#hold')
 await expect(page.locator('#hold')).toBeDisabled()
 await expect(page.locator('.flying')).toHaveCount(0)
})

test('폭발 음성과 그만 하기 후 기록 유지 및 새 판 시작',async({page})=>{
 await page.addInitScript(()=>{
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   document.body.dataset.voices=String(Number(document.body.dataset.voices||0)+1)
   return start.apply(this,args)
  }
  const pieces=[0,.75,0]
  const random=Math.random
  Math.random=()=>pieces.shift()??random()
 })
 await page.setViewportSize({width:402,height:874})
 await page.goto('./')
 await expect(page.locator('#quit')).toBeHidden()
 await page.tap('#start')
 await expect(page.locator('output')).toHaveText('0')
 for(const offset of [-3,0,3]){
  for(let i=0;i<Math.abs(offset);i++)await page.keyboard.press(offset<0?'ArrowLeft':'ArrowRight')
  await page.keyboard.press('Space')
 }
 await expect(page.locator('body')).toHaveAttribute('data-voices','2')
 await page.tap('#pause')
 await expect(page.locator('#quit')).toBeVisible()
 await page.screenshot({path:'test-results/pause.png'})
 await page.tap('#quit')
 await expect(page.locator('#start')).toHaveText('게임 시작')
 await expect(page.locator('#quit')).toBeHidden()
 await expect(page.locator('#best')).toHaveText('100')
 await expect(page.locator('#total')).toHaveText('1')
 await page.tap('#start')
 await expect(page.locator('#score')).toHaveText('000000')
 await page.tap('#pause')
 await page.tap('#quit')
 await page.waitForTimeout(1500)
 await expect(page.locator('#start')).toBeVisible()
})

test('블랙홀은 시작 화면에서만 표시하고 오프라인 영상 구간도 제공',async({page,context})=>{
 await page.goto('./')
 const video=page.locator('#horizon')
 await expect(video).toBeVisible()
 await page.evaluate(async()=>{await navigator.serviceWorker.ready})
 await page.reload()
 await page.waitForFunction(()=>navigator.serviceWorker.controller!==null)
 await context.setOffline(true)
 const result=await page.evaluate(async()=>{
  const r=await fetch('./horizon.mp4',{headers:{Range:'bytes=12-109'}})
  return [r.status,(await r.arrayBuffer()).byteLength]
 })
 expect(result).toEqual([206,98])
 await page.tap('#start')
 await expect(video).toBeHidden()
 expect(await video.evaluate(v=>(v as HTMLVideoElement).paused)).toBe(true)
})

test.describe('iPhone 18 Pro 연속 탭',()=>{
 test.use({isMobile:true,deviceScaleFactor:3,viewport:{width:402,height:874}})
 test('화면 배율은 유지하고 탭마다 한 번씩 회전한다',async({page})=>{
  await page.addInitScript(()=>{
   Math.random=()=>.32 // T 모양
   localStorage.setItem('fx','false')
   document.addEventListener('touchend',event=>{
    if(event.target instanceof HTMLCanvasElement && event.defaultPrevented)
     document.body.dataset.handled=String(Number(document.body.dataset.handled||0)+1)
   })
  })
  await page.goto('./')
  await page.tap('#start')
  await expect(page.locator('output')).toHaveText('0')
  const view=()=>page.evaluate(()=>{
   const v=visualViewport!
   return [v.scale,v.offsetLeft,v.offsetTop,v.width,v.height]
  })
  const before=await view()
  const board=page.locator('.board > canvas:first-child')
  const taps=await page.evaluate(()=>{
   const canvas=document.querySelector('canvas')!
   const ctx=canvas.getContext('2d')!
   const unit=canvas.width/10
   const frames:string[]=[]
   // 중력으로 한 칸 내려와도 맨 윗줄의 모양을 읽는다.
   function read(){
    for(let y=0;y<5;y++){
     const row=[3,4,5].map(x=>Number(ctx.getImageData((x+.5)*unit,(y+.5)*unit,1,1).data[3]>180)).join('')
     if(row!=='000'){frames.push(row);canvas.dataset.rows=frames.join(',');break}
    }
   }
   read()
   canvas.addEventListener('pointerup',read)
   return frames[0]
  })
  expect(taps).toBe('010')
  const box=(await board.boundingBox())!
  for(let i=0;i<2;i++)await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
  await page.waitForTimeout(400)
  expect(await view()).toEqual(before)
  await expect(board).toHaveAttribute('data-rows','010,100,111')
  await expect(page.locator('body')).toHaveAttribute('data-handled','2',{timeout:800})
  for(const id of ['hold','drop','pause'])await expect(page.locator('#'+id)).toBeInViewport({ratio:1})
  await page.tap('#hold')
  await expect(page.locator('#hold')).toBeDisabled()
  await page.tap('#drop')
  await expect(page.locator('#hold')).toBeEnabled()
  await page.tap('#pause')
  await expect(page.locator('#quit')).toBeVisible()
 })
})

test('시작 화면과 게임의 배경은 상단 끝까지, 조작부는 안전 영역 안에 표시',async({page})=>{
 await page.setViewportSize({width:402,height:874})
 await page.goto('./')
 await expect(page.locator('meta[name=apple-mobile-web-app-status-bar-style]')).toHaveAttribute('content','black-translucent')
 // 캡처에 보이는 상단 186 물리 픽셀을 3배율에서 재현한다.
 await page.addStyleTag({content:':root{--safe-top:62px;--safe-bottom:34px}'})
 await page.evaluate(()=>document.fonts.ready)
 const top=async(selector:string)=>(await page.locator(selector).boundingBox())!.y
 expect(await top('.space')).toBe(0)
 expect(await top('#horizon')).toBeGreaterThanOrEqual(62)
 expect(await top('.hero')).toBeGreaterThanOrEqual(62)
 await page.screenshot({path:'test-results/inset-home.png'})
 await page.tap('#start')
 await expect(page.locator('output')).toHaveText('0')
 expect(await top('.space')).toBe(0)
 for(const control of ['#score','#pause','#stats','#pet'])expect(await top(control)).toBeGreaterThanOrEqual(62)
 const drop=(await page.locator('#drop').boundingBox())!
 expect(drop.y+drop.height).toBeLessThanOrEqual(874-34)
 await page.screenshot({path:'test-results/inset-game.png'})
})

test.describe('개발 서버',()=>{
 test.use({baseURL:'http://127.0.0.1:4175/OkTris/'})

 test('춤 전체에서 헬멧 아래 양쪽이 우주복과 겹친다',async({page})=>{
  await page.goto('./')
  await page.tap('#openDance')
  const gaps=await page.locator('#seek').evaluate((seek:HTMLInputElement)=>{
   const helmet=document.querySelector<SVGGElement>('#helmet')!
   const jacket=document.querySelector<SVGPathElement>('#jacket')!
   const gaps:number[]=[]
   for(let ms=0;ms<=Number(seek.max);ms+=Number(seek.step)){
    seek.value=String(ms)
    seek.dispatchEvent(new Event('input'))
    const matrix=helmet.transform.baseVal.consolidate()!.matrix
    // 헬멧 하단 테두리에서 안쪽으로 들어온 두 점을 상의 좌표계에서 검사한다.
    if([-15,15].some(x=>!jacket.isPointInFill(new DOMPoint(x,60).matrixTransform(matrix))))gaps.push(ms)
   }
   return gaps
  })
  expect(gaps).toEqual([])
 })

 test('모찌 댄스 미리보기 재생과 탐색',async({page})=>{
  await page.setViewportSize({width:375,height:667})
  await page.goto('./')
  await page.tap('#openDance')
  const seek=page.locator('#seek')
  const play=page.locator('#playDance')
  await expect(play).toHaveText('일시 정지')
  await play.tap()
  const paused=await seek.inputValue()
  await page.waitForTimeout(150)
  expect(await seek.inputValue()).toBe(paused)
  await expect(seek).toHaveAttribute('max','5000')
  await expect(page.locator('#duration')).toHaveText('5.00초')
  await seek.fill('1100')
  await expect(page.locator('#helmetBack')).toHaveAttribute('opacity','1')
  await seek.fill('1800')
  await expect(page.locator('#expression')).toHaveAttribute('opacity','1')
  await expect(page.locator('#elapsed')).toHaveText('1.80초')
  const times=await page.locator('#dance').evaluate(d=>d.getAnimations({subtree:true}).map(a=>a.currentTime))
  expect(times).toEqual([1800,1800,1800])
  await page.screenshot({path:'test-results/preview.png'})
  await page.selectOption('#speed','.25')
  await play.tap()
  await page.waitForTimeout(400)
  expect(Number(await seek.inputValue())).toBeGreaterThan(1800)
  expect(Number(await seek.inputValue())).toBeLessThan(2050)
  await seek.fill('4410')
  await expect(page.locator('#wink')).toHaveAttribute('opacity','1')
  await seek.fill('4950')
  await page.selectOption('#speed','1')
  await play.tap()
  await expect.poll(async()=>Number(await seek.inputValue())).toBeLessThan(1400)
  await page.uncheck('#loopDance')
  await seek.fill('4900')
  await play.tap()
  await expect(play).toHaveText('다시 재생')
  await play.tap()
  await expect(play).toHaveText('일시 정지')
  await page.keyboard.press('Escape')
  await expect(page.locator('.board #dance')).toHaveCount(1)
  await page.setViewportSize({width:667,height:375})
  await page.tap('#openDance')
  await expect(play).toBeInViewport()
  await page.tap('#closeDance')
 })
})
