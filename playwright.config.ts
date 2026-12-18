import {defineConfig} from '@playwright/test'
const baseURL='http://127.0.0.1:4174/OkTris/'
export default defineConfig({
 webServer:[
  {command:'npx vite preview --host 127.0.0.1 --port 4174 --strictPort',url:baseURL},
  {command:'npx vite --host 127.0.0.1 --port 4175 --strictPort',url:'http://127.0.0.1:4175/OkTris/'}
 ],
 use:{browserName:'webkit',baseURL,hasTouch:true}
})
