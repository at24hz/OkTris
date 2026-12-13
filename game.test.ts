import {test} from 'vitest'
import assert from 'node:assert/strict'
import {Game,pieces} from './game.ts'
test('모든 블록의 경계와 회전',()=>{
 for(let id=1;id<=pieces.length;id++){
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
  g.spawn(1);g.board[17].fill(2).fill(0,3,7);g.y=g.landing
  assert.equal(g.step(),1)
 }
 assert.equal(g.level,2);assert.equal(g.score,300);assert.equal(g.combo,2)
})
test('보관 제한 및 종료',()=>{
 const g=new Game();g.hold();const id=g.id;g.hold();assert.equal(g.id,id)
 g.board[0].fill(1);g.spawn();assert(g.over)
})

test('네 칸으로 구성된 일곱 가지 모양만 등장',()=>{
 assert.deepEqual([...pieces].sort(),['1111','11/11','010/111','011/110','110/011','100/111','001/111'].sort())
 for(let id=1;id<=pieces.length;id++){
  const g=new Game();g.spawn(id)
  for(let i=0;i<4;i++){
   assert.equal(g.shape.flat().filter(Boolean).length,4)
   g.rotate()
  }
  assert.equal(g.shape.map(row=>row.join('')).join('/'),pieces[id-1])
 }
})
test('세로 막대로 네 줄 제거 시 효과 위치와 별 보너스',()=>{
 const g=new Game()
 g.spawn(1);g.rotate()
 for(const row of g.board.slice(-4))row.fill(5).fill(0,g.x,g.x+1)
 g.y=g.landing
 assert.equal(g.step(),4)
 assert.deepEqual(g.cleared.map(row=>row.y),[14,15,16,17])
 for(const {cells} of g.cleared)assert.deepEqual(cells,[5,5,5,1,5,5,5,5,5,5])
 assert.equal(g.stars,1)
 assert.equal(g.score,1850)
 assert.equal(g.board.flat().some(Boolean),false)
})
