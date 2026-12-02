'use strict'
// Generuje aktualnosci.html (lista) i aktualnosci/<slug>.html (wpisy)
// z plików content/aktualnosci/*.md zapisywanych przez Keystatic.
// Nagłówek, stopkę i skrypty bierze z aktualnego aktualnosci.html (jeden szablon w repo).
const fs = require('fs')
const path = require('path')
const matter = require('gray-matter')
const { marked } = require('marked')

const ROOT = path.join(__dirname, '..')
const CONTENT = path.join(ROOT, 'content', 'aktualnosci')
const OUT_DIR = path.join(ROOT, 'aktualnosci')
const LIST_FILE = path.join(ROOT, 'aktualnosci.html')
const SITE = 'https://www.razem-pna.pl'

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function slice(html, from, to) {
  const a = html.indexOf(from)
  const b = html.indexOf(to, a)
  if (a === -1 || b === -1) throw new Error(`Nie znaleziono znacznika: ${from}`)
  return html.slice(a, b + to.length)
}

function toIso(d) {
  const x = d instanceof Date ? d : new Date(d)
  return isNaN(x) ? '' : x.toISOString().slice(0, 10)
}
function formatDate(iso) {
  return iso ? new Date(iso).toLocaleDateString('pl-PL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : ''
}

function getPosts() {
  if (!fs.existsSync(CONTENT)) return []
  return fs.readdirSync(CONTENT)
    .filter(f => /\.(md|mdoc)$/.test(f))
    .map(file => {
      const { data, content } = matter(fs.readFileSync(path.join(CONTENT, file), 'utf-8'))
      // Keystatic zapisuje ścieżkę z podkatalogiem wpisu, np. /img/aktualnosci/<slug>/image.jpg
      const image = String(data.image || '').replace(/^\//, '')
      return {
        slug: file.replace(/\.(md|mdoc)$/, ''),
        title: String(data.title || ''),
        date: toIso(data.date),
        excerpt: String(data.excerpt || ''),
        image,
        imageAlt: String(data.imageAlt || ''),
        // zdjęcia w treści: strony wpisów leżą w aktualnosci/, więc /img/ -> ../img/
        html: marked(content).replace(/src="\/img\//g, 'src="../img/'),
      }
    })
    .sort((a, b) => b.date.localeCompare(a.date))
}

// Przedrostek ../ dla względnych adresów (strony w podkatalogu)
function relink(html, prefix) {
  return prefix ? html.replace(/(href|src)="(?!https?:|mailto:|tel:|#|\/|\.\.\/)/g, `$1="${prefix}`) : html
}

function page({ title, desc, canonical, prefix, header, footer, scripts, main }) {
  return `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} – Stowarzyszenie „RAZEM”</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/${canonical}">
<link rel="icon" href="${prefix}img/favicon.png" type="image/png">
<link rel="stylesheet" href="${prefix}css/style.css">
<link rel="stylesheet" href="${prefix}css/dostepnosc.css">
<script>document.documentElement.classList.add('js');try{var a=JSON.parse(localStorage.getItem('razem-a11y'))||{};if(a.contrast===1||a.contrast===2)document.documentElement.classList.add('a11y-c'+a.contrast);}catch(e){}</script>
</head>
<body>
<a class="skip" href="#tresc">Przejdź do treści</a>
${relink(header, prefix)}
<main id="tresc" tabindex="-1">
${main}
</main>
${relink(footer, prefix)}
${relink(scripts, prefix)}
</body>
</html>
`
}

function main() {
  const tpl = fs.readFileSync(LIST_FILE, 'utf-8')
  const header = slice(tpl, '<header class="site-header">', '</header>')
  const footer = slice(tpl, '<footer class="site-footer">', '</footer>')
  const scripts = tpl.slice(tpl.indexOf('</footer>') + '</footer>'.length, tpl.indexOf('</body>')).trim()

  const posts = getPosts()
  console.log(`Wpisów: ${posts.length}`)

  // lista
  const items = posts.length
    ? `<ul class="news-list plain">\n${posts.map(p => `<li class="news-item">
${p.image ? `  <img class="news-img" src="${esc(p.image)}" alt="${esc(p.imageAlt)}" loading="lazy">\n` : ''}  <div class="news-body">
    <p class="news-date"><time datetime="${p.date}">${formatDate(p.date)}</time></p>
    <h2><a href="aktualnosci/${esc(p.slug)}.html">${esc(p.title)}</a></h2>
    <p>${esc(p.excerpt)}</p>
    <p><a class="news-more" href="aktualnosci/${esc(p.slug)}.html">Czytaj dalej<span class="sr-only">: ${esc(p.title)}</span></a></p>
  </div>
</li>`).join('\n')}\n</ul>`
    : '<p>Wkrótce pojawią się tu pierwsze wpisy.</p>'
  const fb = `<p>Bieżące informacje publikujemy także na <a href="https://www.facebook.com/profile.php?id=100069698678599" target="_blank" rel="noopener noreferrer">Facebooku Stowarzyszenia<span class="sr-only"> (otwiera się w nowej karcie)</span></a>.</p>`
  fs.writeFileSync(LIST_FILE, page({
    title: 'Aktualności', desc: 'Aktualności Stowarzyszenia „RAZEM”.', canonical: 'aktualnosci.html', prefix: '',
    header, footer, scripts,
    main: `<div class="page-head"><div class="wrap">\n  <h1>Aktualności</h1>\n</div></div>\n<div class="wrap prose">\n${items}\n${fb}\n</div>`,
  }), 'utf-8')

  // wpisy
  fs.rmSync(OUT_DIR, { recursive: true, force: true })
  fs.mkdirSync(OUT_DIR, { recursive: true })
  for (const p of posts) {
    const body = `<div class="page-head"><div class="wrap">
  <p class="news-date"><time datetime="${p.date}">${formatDate(p.date)}</time></p>
  <h1>${esc(p.title)}</h1>
</div></div>
<div class="wrap prose">
${p.image ? `<img class="news-hero" src="../${esc(p.image)}" alt="${esc(p.imageAlt)}">\n` : ''}${p.html}
<p><a href="../aktualnosci.html">Wszystkie aktualności</a></p>
</div>`
    fs.writeFileSync(path.join(OUT_DIR, `${p.slug}.html`), page({
      title: p.title, desc: p.excerpt || p.title, canonical: `aktualnosci/${p.slug}.html`, prefix: '../',
      header, footer, scripts, main: body,
    }), 'utf-8')
  }

  // sitemap
  const smPath = path.join(ROOT, 'sitemap.xml')
  let sm = fs.readFileSync(smPath, 'utf-8').split('\n').filter(l => !l.includes('/aktualnosci/'))
  const at = sm.findIndex(l => l.includes('/aktualnosci.html'))
  sm.splice(at + 1, 0, ...posts.map(p => `  <url><loc>${SITE}/aktualnosci/${p.slug}.html</loc></url>`))
  fs.writeFileSync(smPath, sm.join('\n'), 'utf-8')
  console.log('Build zakończony.')
}

main()
