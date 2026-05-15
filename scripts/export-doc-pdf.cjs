const fs = require('fs')
const path = require('path')

const projectRoot = process.cwd()
const mdPath = path.join(projectRoot, 'docs', '戏曲APP原型介绍文档.md')
const htmlPath = path.join(projectRoot, 'docs', '戏曲APP原型介绍文档.preview.html')
const pdfPath = path.join(projectRoot, 'docs', '戏曲APP原型介绍文档.pdf')

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const markdownToHtml = (markdown) => {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  let inList = false
  const output = []

  const closeList = () => {
    if (inList) {
      output.push('</ul>')
      inList = false
    }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) {
      closeList()
      continue
    }
    const imgMatch = line.match(/^!\[(.*)\]\((.*)\)$/)
    if (imgMatch) {
      closeList()
      output.push(`<figure><img src="${imgMatch[2]}" alt="${escapeHtml(imgMatch[1])}" /></figure>`)
      continue
    }
    const h3 = line.match(/^###\s+(.*)$/)
    if (h3) {
      closeList()
      output.push(`<h3>${escapeHtml(h3[1])}</h3>`)
      continue
    }
    const h2 = line.match(/^##\s+(.*)$/)
    if (h2) {
      closeList()
      output.push(`<h2>${escapeHtml(h2[1])}</h2>`)
      continue
    }
    const h1 = line.match(/^#\s+(.*)$/)
    if (h1) {
      closeList()
      output.push(`<h1>${escapeHtml(h1[1])}</h1>`)
      continue
    }
    const ordered = line.match(/^\d+\.\s+(.*)$/)
    if (ordered) {
      closeList()
      output.push(`<p>${escapeHtml(ordered[1])}</p>`)
      continue
    }
    const bullet = line.match(/^-\s+(.*)$/)
    if (bullet) {
      if (!inList) {
        output.push('<ul>')
        inList = true
      }
      output.push(`<li>${escapeHtml(bullet[1])}</li>`)
      continue
    }
    closeList()
    output.push(`<p>${escapeHtml(line)}</p>`)
  }
  closeList()
  return output.join('\n')
}

const markdown = fs.readFileSync(mdPath, 'utf8')
const contentHtml = markdownToHtml(markdown)
const baseHref = `file:///${path.join(projectRoot, 'docs').replace(/\\/g, '/')}/`

const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <base href="${baseHref}">
  <style>
    body {
      font-family: "Microsoft YaHei", "PingFang SC", Arial, sans-serif;
      line-height: 1.7;
      color: #111827;
      max-width: 920px;
      margin: 24px auto;
      padding: 0 16px;
    }
    h1, h2, h3 {
      margin-top: 1.2em;
      margin-bottom: 0.5em;
      line-height: 1.35;
    }
    p, li {
      font-size: 14px;
    }
    img {
      max-width: 100%;
      height: auto;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      margin: 8px 0 14px;
    }
    code {
      background: #f3f4f6;
      padding: 1px 5px;
      border-radius: 4px;
    }
  </style>
</head>
<body>
${contentHtml}
</body>
</html>`

fs.writeFileSync(htmlPath, html, 'utf8')
console.log(`HTML preview generated: ${htmlPath}`)
console.log(`Next step: print to PDF -> ${pdfPath}`)
