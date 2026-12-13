import {test} from 'vitest'
import assert from 'node:assert/strict'
import {Game} from './game.ts'
test('모든 블록의 경계와 회전',()=>{
 for(let id=1;id<=9;id++){
  const g=new Game();g.spawn(id)
  for(let i=0;i<10;i++)g.move(-1)
  assert.equal(g.x,0)
  for(let i=0;i<4;i++){g.rotate();assert(g.fits(g.x,g.y))}
  assert(!g.fits(g.x,g.landing+1))
 }
})
test('연속 제거와 레벨 상승',()=>{
 const g=new Game();g.lines=8
 for(let i=0;i<2;i++){
  g.spawn(1);g.board[17].fill(2).fill(0,3,6);g.y=g.landing
  assert.equal(g.step(),1)
 }
 assert.equal(g.level,2);assert.equal(g.score,300);assert.equal(g.combo,2)
})
test('보관 제한 및 종료',()=>{
 const g=new Game();g.hold();const id=g.id;g.hold();assert.equal(g.id,id)
 g.board[0].fill(1);g.spawn();assert(g.over)
})
