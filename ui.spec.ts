import {test,expect} from '@playwright/test'
test('화면 전환과 터치 조작',async({page})=>{
 test.setTimeout(60000)
 await page.goto('./')
 for(const [width,height] of [[402,874],[466,678],[951,669],[669,951],[874,402],[678,466]]){
  await page.setViewportSize({width,height})
  await expect(page.locator('dialog')).toBeVisible()
  await page.locator('#start').tap()
  await expect(page.locator('output')).toHaveText('0')
  const box=(await page.locator('canvas').boundingBox())!
  expect(box.height).toBeGreaterThan(height*.75)
  expect(box.y+box.height).toBeLessThanOrEqual(height)
  for(const id of ['pause','hold','drop']){
   const button=(await page.locator('#'+id).boundingBox())!
   expect(button.x).toBeGreaterThanOrEqual(0)
   expect(button.x+button.width).toBeLessThanOrEqual(width)
   expect(button.y+button.height).toBeLessThanOrEqual(height)
   expect(button.x>=box.x+box.width||button.x+button.width<=box.x||button.y>=box.y+box.height||button.y+button.height<=box.y).toBe(true)
  }
  await page.locator('canvas').tap()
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
 await expect(page.locator('canvas')).toBeVisible()
 await page.locator('#pause').tap()
 await expect(page.locator('h1')).toHaveText('일시정지')
})
test('주아체 표시와 네 줄 동시 제거 연출',async({page})=>{
 await page.addInitScript(()=>{Math.random=()=>0})
 await page.setViewportSize({width:402,height:874})
 await page.goto('./')
 await page.evaluate(()=>document.fonts.ready)
 expect(await page.evaluate(()=>document.fonts.check('24px Jua','게임 시작'))).toBe(true)
 await page.screenshot({path:'test-results/home.png'})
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
 await page.screenshot({path:'test-results/clear.png'})
})
