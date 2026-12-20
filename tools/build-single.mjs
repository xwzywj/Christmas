// 把 app/index.html 依赖的 vendor 脚本内联，产出可直接发布的根目录 index.html
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8')

// 内联时避免把 </script> 提前闭合
const guard = (code) => code.replace(/<\/script/gi, '<\\/script')

let html = read('app/index.html')

const replacements = [
  ['<script src="./vendor/three.min.js"></script>', guard(read('app/vendor/three.min.js'))],
  ['<script src="./vendor/OrbitControls.js"></script>', guard(read('app/vendor/OrbitControls.js'))],
]

for (const [tag, code] of replacements) {
  if (!html.includes(tag)) {
    console.error('找不到要替换的标签：', tag)
    process.exit(1)
  }
  html = html.replace(tag, `<script>\n${code}\n</script>`)
}

const out = path.join(root, 'index.html')
fs.writeFileSync(out, html, 'utf8')

const kb = (fs.statSync(out).size / 1024).toFixed(0)
console.log(`已生成发布版：index.html（${kb} KB）`)
