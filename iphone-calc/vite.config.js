import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 中文注释：一般保持默认；若部署到 GitHub Pages 的子路径，下面的 base 需要修改（见部署章节）
export default defineConfig({
  plugins: [vue()],
  // base: '/', // GitHub Pages 子路径部署时改成 '/你的仓库名/'
})
