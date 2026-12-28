// Language: links from outside open the English page, which goes to the language chosen before or, without one, to the browser's.
const here = document.documentElement.dataset.l
const links = [...document.querySelectorAll('.linguas a')]
const read = () => { try { return localStorage.getItem('nine-gates-language') } catch { return null } }
for (const link of links) link.addEventListener('click', () => {
  try { localStorage.setItem('nine-gates-language', link.dataset.l) } catch {}
  link.hash = location.hash
})
if (here === 'en') {
  const to = [read(), ...(navigator.languages ?? [])].map(code => links.find(link => link.dataset.l === code?.slice(0, 2))).find(Boolean)
  if (to && to.dataset.l !== here) location.replace(to.href + location.hash)
}

// On a phone the list of pages starts closed.
const menu = document.querySelector('.menu'), narrow = matchMedia('(max-width: 60rem)')
const fold = () => { menu.open = !narrow.matches }
narrow.addEventListener('change', fold)
fold()

// Search: the list is only fetched when someone uses it.
const input = document.querySelector('.busca input'), box = document.querySelector('.achados')
const plain = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
let list
const search = async () => {
  const words = plain(input.value).split(/\s+/).filter(Boolean)
  if (!words.length) { box.hidden = true; return }
  try { list ??= (await (await fetch('search.json')).json()).map(entry => [...entry, plain(entry[0]), plain(entry[0] + ' ' + entry[3])]) } catch { return }
  const hits = list.filter(entry => words.every(word => entry[5].includes(word)))
    .sort((a, b) => b[4].startsWith(words[0]) - a[4].startsWith(words[0]) || a[4].length - b[4].length).slice(0, 12)
  box.replaceChildren(...hits.map(([title, href, , extra]) => {
    const a = document.createElement('a'), small = document.createElement('small')
    a.href = href; a.textContent = title
    if (extra && extra !== title) { small.textContent = extra; a.append(small) }
    return a
  }))
  if (!hits.length) box.append(Object.assign(document.createElement('p'), { textContent: input.dataset.nada }))
  box.hidden = false
}
input.addEventListener('input', search)
input.addEventListener('focus', search)
addEventListener('click', event => { if (!event.target.closest('.busca, .achados')) box.hidden = true })
addEventListener('keydown', event => { if (event.key === 'Escape') box.hidden = true })
