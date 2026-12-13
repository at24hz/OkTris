import {stripTypeScriptTypes} from 'node:module'
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const code=stripTypeScriptTypes(read('game.ts')+'\n'+read('main.ts').split('\n').slice(1,-2).join('\n'))
writeFileSync('../OkTris.html',read('index.html').replace(/<link rel="manifest".*?<title>/,'<title>').replace('<link rel="stylesheet" href="./style.css">','<style>'+read('style.css')+'</style>').replace('src="./main.ts">','>'+code))
