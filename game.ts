// I, Z, T, S, L, O, J
export const pieces=['1111','110/011','010/111','011/110','001/111','11/11','100/111'] as const
const row=()=>Array<number>(10).fill(0)
const pick=()=>1+Math.floor(Math.random()*pieces.length)
export type ClearedRow={y:number,cells:number[]}
export class Game {
 cleared:ClearedRow[]=[]
 board=Array.from({length:18},row)
 queue=[pick(),pick(),pick()]
 id=0; held=0; used=false; over=false
 shape:number[][]=[]
 x=0;y=0;score=0;lines=0;combo=0;stars=0
 constructor(){this.spawn()}
 get level(){return 1+Math.floor(this.lines/10)}
 spawn(id=0){
  if(!id){id=this.queue.shift()!;this.queue.push(pick())}
  this.id=id
  this.shape=pieces[id-1].split('/').map(s=>[...s].map(Number))
  this.x=Math.floor((10-this.shape[0].length)/2)
  this.y=0
  this.over=!this.fits(this.x,0)
 }
 fits(x:number,y:number,s=this.shape){
  return s.every((r,j)=>r.every((v,i)=>!v||this.board[y+j]?.[x+i]===0))
 }
 get landing(){let y=this.y;while(this.fits(this.x,y+1))y++;return y}
 move(dx:number){
  if(this.fits(this.x+dx,this.y))this.x+=dx
 }
 rotate(){
  const s=this.shape[0].map((_,i)=>this.shape.map(r=>r[i]).reverse())
  for(const d of [0,1,-1,2,-2])if(this.fits(this.x+d,this.y,s)){
   this.x+=d;this.shape=s;break
  }
 }
 hold(){
  if(this.used)return
  const old=this.held
  this.held=this.id;this.used=true;this.spawn(old)
 }
 step(){
  this.cleared=[]
  if(this.fits(this.x,this.y+1)){this.y++;return -1}
  this.shape.forEach((r,j)=>r.forEach((v,i)=>{if(v)this.board[this.y+j][this.x+i]=this.id}))
  this.board=this.board.filter((r,y)=>{
   if(r.includes(0))return true
   this.cleared.push({y,cells:r})
   return false
  })
  const n=18-this.board.length
  while(this.board.length<18)this.board.unshift(row())
  this.combo=n?this.combo+1:0
  const bonus=n>=2||this.combo>=3
  if(bonus)this.stars++
  this.score+=n*n*100*this.level*this.combo+(bonus?250:0)
  this.lines+=n;this.used=false;this.spawn()
  return n
 }
}
export function preview(id:number){return id?pieces[id-1].split('/'):[]}
