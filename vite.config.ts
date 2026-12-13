import {defineConfig} from 'vite'
const version=process.env.GITHUB_SHA||String(Date.now())
export default defineConfig({
 base:'/OkTris/',
 plugins:[{
  name:'oktris-version',
  apply:'build',
  transformIndexHtml(){
   return [{tag:'meta',attrs:{name:'oktris-version',content:version},injectTo:'head'}]
  },
  generateBundle(){
   this.emitFile({type:'asset',fileName:'version.json',source:JSON.stringify({version})})
  }
 }]
})
