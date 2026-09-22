import fs from 'fs'
import path from 'path'

const cssContent = fs.readFileSync('src/App.css', 'utf8') + '\n' + fs.readFileSync('src/index.css', 'utf8')

function findJsxFiles(dir) {
  let results = []
  const list = fs.readdirSync(dir)
  list.forEach(file => {
    const fullPath = path.join(dir, file)
    const stat = fs.statSync(fullPath)
    if (stat && stat.isDirectory()) {
      results = results.concat(findJsxFiles(fullPath))
    } else if (file.endsWith('.jsx')) {
      results.push(fullPath)
    }
  })
  return results
}

const files = findJsxFiles('src')
const missingClassesByFile = {}

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8')
  const classMatches = content.matchAll(/className=["']([^"']+)["']/g)
  for (const m of classMatches) {
    const classNames = m[1].split(/\s+/).filter(Boolean)
    classNames.forEach(cls => {
      if (cls.includes('$') || cls.includes('{') || cls.includes('}')) return
      const escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      const regex = new RegExp('\\.' + escaped + '(?![\\w-])')
      if (!regex.test(cssContent)) {
        if (!missingClassesByFile[file]) missingClassesByFile[file] = new Set()
        missingClassesByFile[file].add(cls)
      }
    })
  }
})

const report = {}
let totalMissing = 0
for (const f of Object.keys(missingClassesByFile)) {
  const arr = Array.from(missingClassesByFile[f])
  report[path.relative('src', f)] = arr
  totalMissing += arr.length
}

fs.writeFileSync('test-artifacts/missing-css-report.json', JSON.stringify(report, null, 2))
console.log(`Scan completed. Found ${totalMissing} instances of missing CSS classes across ${Object.keys(report).length} files.`)

