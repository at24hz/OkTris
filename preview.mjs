import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const code=stripTypeScriptTypes(['game','dance','sound','graphics','updates','main'].map(name=>read(name+'.ts').replace(/^import .*$/gm,'')).join('\n'))
const font=readFileSync('public/Jua.woff2').toString('base64')
const style=read('style.css').replace('/Jua.woff2','data:font/woff2;base64,'+font)
writeFileSync('../OkTris.html',read('index.html')
 .replace('./horizon.mp4',()=> 'data:video/mp4;base64,'+readFileSync('public/horizon.mp4').toString('base64'))
 .replace('./horizon.jpg',()=> 'data:image/jpeg;base64,'+readFileSync('public/horizon.jpg').toString('base64'))
 .replace(/<link rel="manifest".*$/m,'')
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+style+'</style><!--'+read('public/OFL.txt')+'-->')
 .replace('src="./main.ts">',()=>'>'+code))
