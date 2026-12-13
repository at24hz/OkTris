import {defineConfig} from '@playwright/test'
const baseURL='http://127.0.0.1:4174/OkTris/'
export default defineConfig({
 webServer:{command:'npx vite preview --host 127.0.0.1 --port 4174 --strictPort',url:baseURL},
 use:{browserName:'webkit',baseURL,hasTouch:true}
})
