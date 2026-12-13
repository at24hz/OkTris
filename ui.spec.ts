import {test,expect} from '@playwright/test'
test('화면 전환과 터치 조작',async({page})=>{
 await page.goto('./')
 for(const [width,height] of [[402,874],[466,678],[951,669],[669,951]]){
  await page.setViewportSize({width,height})
  await expect(page.locator('dialog')).toBeVisible()
  await page.locator('#start').tap()
  await page.waitForTimeout(1600)
  const box=await page.locator('canvas').boundingBox()
  expect(box!.height).toBeGreaterThan(height*.75)
  expect(box!.y+box!.height).toBeLessThanOrEqual(height)
  await page.locator('canvas').tap()
  await page.screenshot({path:'test-results/'+width+'.png'})
  await page.locator('#drop').tap()
 }
})
