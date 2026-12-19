const $ = (s) => document.querySelector(s),
  main = $('main'),
  modal = $('dialog'),
  head = $('header')
const names = ['CAMISETA BRANCA', 'CAMISETA PRETA', 'BONÉ TRUCKER']
const color = ['Branca', 'Preta', 'Preto e branco'],
  type = ['T-SHIRTS', 'T-SHIRTS', 'ACCESSORIES']
const flat = ['tee0', 'tee1', 'cap'],
  pics = ['street1', 'street4', 'chrome'],
  sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  all = [0, 1, 2]
const offer =
  '<span class="offer" lang="pt-BR"><del>R$ 99,90</del><strong>troque pela sua alma</strong></span>'
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.dynastyChrome || '[]')
    if (!Array.isArray(stored)) return []
    return stored.filter(
      (item) =>
        item &&
        all.includes(item.i) &&
        Number.isSafeInteger(item.q) &&
        item.q > 0 &&
        (item.i === 2 ? item.size === 'One size' : sizes.includes(item.size)),
    )
  } catch {
    return []
  }
}
let cart = loadCart(),
  last = 0,
  slide = 0
function save() {
  try {
    localStorage.dynastyChrome = JSON.stringify(cart)
  } catch {}
  const count = cart.reduce((n, x) => n + x.q, 0)
  $('#count').textContent = count || ''
  $('#count').parentElement.setAttribute(
    'aria-label',
    'Carrinho de compras, ' + count + ' itens',
  )
}
save()
onscroll = () => {
  if (last >= 0 && Math.abs(scrollY - last) < 5 && scrollY > 100) return
  head.classList.toggle('clear', !!$('.hero') && scrollY < 40)
  head.classList.toggle('hide', !!$('.hero') && scrollY > 100 && scrollY > last)
  last = scrollY
}
const homeLink =
  '<a class="home-link" href="#" lang="pt-BR"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 3 21 10V21H15V14H9V21H3Z"/></svg>Voltar ao início</a>'
function show(title, html, theme = '') {
  modal.className = theme
  modal.setAttribute('aria-label', title)
  modal.innerHTML =
    `<div class="row"><h2>${title}</h2><button class="x" aria-label="Fechar" onclick="this.closest('dialog').close()">×</button></div>` +
    homeLink +
    html
  if (!modal.open) modal.showModal()
  else modal.querySelector('.x').focus({ preventScroll: true })
  modal.scrollTop = 0
  syncMedia()
}
modal.onclick = (e) => {
  if (
    e.target.closest('a') ||
    (e.target === modal && e.clientX < modal.getBoundingClientRect().left)
  )
    modal.close()
}
function menu() {
  const instagram = document
    .querySelector('footer a[href*="instagram.com"]')
    .getAttribute('href')
  show(
    'dynasty.brl',
    `<div class="menu" lang="pt-BR">
    <nav aria-label="Categorias">
      <a href="#T-SHIRTS">T-SHIRT</a>
      <a href="#ACCESSORIES">ACCESSORIES</a>
    </nav>
    <div class="contacts">
      <h3>CONTATO</h3>
      <a href="${instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram da DYNASTY, abre em nova aba">Instagram @dynasty.brl</a>
      <a href="mailto:dynastyworld59@gmail.com">dynastyworld59@gmail.com</a>
    </div>
  </div>`,
  )
}
function category(r) {
  const title = r === 'T-SHIRTS' ? 'T-SHIRT' : 'ACCESSORIES'
  main.innerHTML = `<section><div class="row"><h1>${title}</h1><a class="under" href="#shop">VER TUDO</a></div><div class="grid">${cards(all.filter((i) => type[i] === r))}</div></section>`
}
function cards(ids) {
  return (
    ids
      .map(
        (i) =>
          `<article><div class="media"><div class="photos"><a href="#item${i}"><img class="flat" loading="lazy" src="${flat[i]}.webp" alt="${names[i]}"></a><a href="#item${i}"><img loading="lazy" src="${pics[i]}.webp" alt="Campanha"></a></div><button class="plus" aria-label="Adicionar rapidamente ${names[i]}" onclick="quick(${i})">+</button></div><a href="#item${i}">${names[i]}</a>${offer}</article>`,
      )
      .join('') || '<p>Nenhuma peça encontrada.</p>'
  )
}
function arrivals(ids = all) {
  return `<section id="new"><div class="row"><h2>${ids.length === all.length ? 'NOVIDADES' : 'VEJA TAMBÉM'}</h2><a class="under" href="#shop">VER TUDO</a></div><div class="grid">${cards(ids)}</div></section>`
}
const campaign = [
  'Camisetas DYNASTY preta e branca',
  'Duas camisetas brancas diante de um muro grafitado',
  'Camiseta branca e bermuda preta',
  'Camisas rosas na ponte',
  'Camiseta preta estampada à noite',
]
let slideTimer,
  visible = true,
  observer,
  touching = false

function syncMedia() {
  clearTimeout(slideTimer)
  const video = $('.film video')
  if (!video) return
  const stop = document.hidden || modal.open || !visible || touching
  if (stop || slide !== 0) video.pause()
  if (stop) return
  if (slide === 0) {
    if (video.error) {
      change(1)
      return
    }
    video.play().catch((err) => {
      if (err.name !== 'AbortError' && video.isConnected && slide === 0) {
        change(1)
      }
    })
  } else slideTimer = setTimeout(() => change(slide + 1), 4000)
}
document.addEventListener('visibilitychange', syncMedia)
modal.addEventListener('close', syncMedia)
function change(n) {
  const video = $('.film video')
  if (!video) return
  const previous = slide
  slide = (n + 6) % 6
  const stage = $('.stage')
  const entering = previous === 0 && slide !== 0
  const leaving = previous !== 0 && slide === 0
  if (entering || leaving) stage.classList.toggle('reverse', n < previous)
  const step = leaving || entering ? 0 : slide - previous
  $('.stage').classList.toggle('watching', slide === 0)
  $('.film').setAttribute('aria-hidden', slide !== 0)
  $('.campaign').setAttribute('aria-hidden', slide === 0)
  if (slide === 0) {
    video.currentTime = 0
    video.playedLoops = 0
    video.lastPosition = 0
  }
  document.querySelectorAll('.campaign img').forEach((img, i) => {
    const target = leaving ? previous : slide
    const offset = ((i - Math.max(0, target - 1) + 7) % 5) - 2
    const old = Number(img.dataset.offset)
    // Only wrap offscreen frames instantly. Every visible frame travels with the strip.
    img.style.transition =
      step && (Math.abs(old - offset) <= 2 || old === 1 || offset === 1)
        ? ''
        : 'none'
    img.style.transform = 'translate3d(' + offset * 100 + '%,0,0)'
    img.dataset.offset = offset
    img.classList.toggle('active', offset === 0)
    img.setAttribute('aria-hidden', offset !== 0)
  })
  document.querySelectorAll('.slides button').forEach((b, i) => {
    b.classList.toggle('on', i === slide)
    b.setAttribute('aria-pressed', i === slide)
  })
  syncMedia()
}
function home() {
  main.innerHTML =
    `<div class="hero">
    <div class="stage watching">
      <div class="film">
        <video autoplay loop muted playsinline disablepictureinpicture preload="metadata" poster="poster.webp" src="drop.mp4" aria-label="Vídeo da campanha DY Metallic Crest"></video>
      </div>
      <div class="campaign">${campaign.map((alt, i) => `<img src="street${i}.webp" alt="${alt}" fetchpriority="low">`).join('')}</div>
    </div>
    <div class="copy"><h1>DROP - DY METALLIC CREST</h1><a class="cta" href="#shop">ADQUIRA JÁ</a>
      <div class="controls"><div class="slides">${['Vídeo', ...campaign].map((_, i) => `<button aria-label="${i ? 'Foto ' + i : 'Vídeo'}" onclick="change(${i})"></button>`).join('')}</div>
      </div>
    </div></div>` + arrivals()
  const video = $('.film video'),
    stage = $('.stage')
  video.muted = true
  let waitTimer
  function fallback() {
    clearTimeout(waitTimer)
    waitTimer = setTimeout(() => {
      if (
        video.isConnected &&
        slide === 0 &&
        video.readyState < 3 &&
        !document.hidden &&
        !modal.open &&
        visible
      )
        change(1)
    }, 6500)
  }
  video.onwaiting = fallback
  video.onloadstart = fallback
  video.onplaying = () => clearTimeout(waitTimer)
  video.onerror = () => {
    if (slide === 0 && video.isConnected) change(1)
  }
  // Count actual playback, excluding time spent in other tabs or menus.
  video.ontimeupdate = () => {
    if (slide !== 0 || !video.isConnected || !Number.isFinite(video.duration))
      return
    const position = video.currentTime
    if (position + video.duration / 2 < video.lastPosition) video.playedLoops++
    video.lastPosition = position
    if (video.playedLoops * video.duration + position >= 20) change(1)
  }
  visible = true
  touching = false
  if (globalThis.IntersectionObserver) {
    observer = new IntersectionObserver(([entry]) => {
      if (stage.isConnected) {
        visible = entry.isIntersecting
        syncMedia()
      }
    })
    observer.observe(stage)
  }
  slide = 0
  change(0)
  let start
  stage.ontouchstart = (e) => {
    start = e.touches[0]
    touching = true
    syncMedia()
  }
  stage.ontouchcancel = () => {
    touching = false
    syncMedia()
  }
  stage.ontouchend = (e) => {
    touching = false
    if (!start || e.touches?.length) {
      syncMedia()
      return
    }
    const end = e.changedTouches[0],
      dx = start.clientX - end.clientX
    if (Math.abs(dx) > Math.max(42, Math.abs(start.clientY - end.clientY)))
      change(slide + Math.sign(dx))
    else syncMedia()
  }
}
function searchShop() {
  show(
    'BUSCAR',
    '<input autofocus type="search" id="query" style="border-bottom:1px solid;margin-bottom:20px" aria-label="Buscar produtos" placeholder="Buscar na coleção" oninput="findItems()"><div class="grid" aria-live="polite" id="results" style="grid-template-columns:1fr 1fr"></div>',
  )
  findItems()
  $('#query').focus()
}
function findItems() {
  const clean = (value) =>
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const words = clean($('#query').value).trim().split(/\s+/)
  $('#results').innerHTML = cards(
    all.filter((i) => {
      const terms = clean(
        [
          names[i],
          color[i],
          type[i],
          'dynasty metallic crest',
          i === 2
            ? 'acessorios cap black white'
            : 'camisetas tee ' + (i ? 'black preto' : 'white branco'),
        ].join(' '),
      )
      return words.every((w) => terms.includes(w))
    }),
  )
}
function shop(r) {
  main.innerHTML =
    '<section><div class="row"><h1>TODAS AS PEÇAS</h1></div><div class="filters">' +
    [
      ['Categoria', 'T-SHIRTS', 'ACCESSORIES'],
      ['Cor', 'Branco', 'Preto'],
      ['Tamanho', ...sizes, 'Único'],
    ]
      .map(
        (a, i) =>
          `<select id="f${i}" aria-label="${a[0]}" onchange="filterShop()">${a.map((v) => '<option>' + v + '</option>').join('')}</select>`,
      )
      .join('') +
    '</div><div class="grid"></div></section>'
  if (type.includes(r)) $('#f0').value = r
  filterShop()
}
function filterShop() {
  let [a, b, c] = Array.from(main.querySelectorAll('select'))
  $('.grid').innerHTML = cards(
    all.filter(
      (i) =>
        (!a.selectedIndex || a.value === type[i]) &&
        (!b.selectedIndex || i === 2 || i === b.selectedIndex - 1) &&
        (!c.selectedIndex || (i === 2) === (c.value === 'Único')),
    ),
  )
}
function choose(i) {
  return `${offer}${i === 2 ? '<p>Tamanho único</p>' : '<div class="row">Tamanho<button class="under" aria-expanded="false" onclick="guide(this)">Guia de tamanhos</button></div><div class="measurements" hidden></div><div class="sizes">' + sizes.map((x) => `<button aria-pressed="false" onclick="pick(this)">${x}</button>`).join('') + '</div>'}<div class="sticky"><button class="cta black add" onclick="add(${i},this)">ADICIONAR AO CARRINHO</button></div>`
}
function pick(b) {
  b.parentNode.querySelectorAll('button').forEach((x) => {
    x.classList.toggle('selected', x === b)
    x.setAttribute('aria-pressed', x === b)
  })
  b.parentNode.nextElementSibling.firstChild.textContent =
    'ADICIONAR AO CARRINHO'
}
function quick(i) {
  show(
    names[i],
    `<a href="#item${i}"><img width="100%" src="${flat[i]}.webp" alt="${names[i]}"></a>` +
      choose(i),
  )
}
function product(i) {
  main.innerHTML =
    `<div class="product"><div><div class="photos" onscroll="document.querySelector('.dots').textContent=(1+Math.round(this.scrollLeft/this.clientWidth))+' / 2'">${[flat[i], pics[i]].map((s, j) => `<button class="zoom" aria-label="Ampliar ${names[i]}, foto ${j + 1}" onclick="zoom('${s}')"><img class="${j ? '' : 'flat'}" src="${s}.webp" alt="${names[i]}"></button>`).join('')}</div><div class="gallery-nav"><button aria-label="Foto anterior" onclick="photo(-1)">‹</button><span class="dots">1 / 2</span><button aria-label="Próxima foto" onclick="photo(1)">›</button></div></div><section><h1>${names[i]}</h1>${choose(i)}<p>${['Camiseta branca com estampa cromada de leão e estrela.', 'Camiseta preta com estampa prateada de leão e estrela.', 'Frente branca estampada, tela preta nas laterais e aba curva preta.'][i]}</p><details><summary>Envios e devoluções</summary><p>${shipping}</p></details></section></div>` +
    arrivals(all.filter((j) => j !== i))
}
function zoom(s) {
  show(
    'DYNASTY',
    `<img class="large" onclick="this.closest('dialog').close()" src="${s}.webp" alt="Detalhe da peça">`,
  )
}
function add(i, b) {
  let size =
    i === 2
      ? 'One size'
      : b.closest('section,dialog').querySelector('.selected')?.textContent
  if (!size) {
    b.textContent = 'ESCOLHA O TAMANHO'
    return
  }
  let x = cart.find((x) => x.i === i && x.size === size)
  if (x) x.q++
  else cart.push({ i, size, q: 1 })
  save()
  bag()
}
function adjust(j, n, review = false) {
  const y = modal.scrollTop
  const active = document.activeElement
  const button =
    active?.parentElement?.tagName === 'ASIDE'
      ? Array.from(active.parentElement.children).indexOf(active)
      : -1
  cart[j].q += n
  if (cart[j].q <= 0) cart.splice(j, 1)
  save()
  bag(review)
  const lines = modal.querySelectorAll('.line aside')
  const row = lines[Math.min(j, lines.length - 1)]
  if (button >= 0 && row) row.children[button]?.focus({ preventScroll: true })
  modal.scrollTop = y
}
function bag(review = false) {
  show(
    review ? 'REVISAR PEDIDO' : 'CARRINHO',
    cart.length
      ? cart
          .map(
            ({ i, size, q }, j) =>
              `<div class="line"><img src="${flat[i]}.webp" alt=""><div><b>${names[i]}</b><br><small>${i === 2 ? 'Único' : size} · ${color[i]}</small>${offer}<aside><button aria-label="Diminuir quantidade" onclick="adjust(${j},-1,${review})">−</button>${q}<button aria-label="Aumentar quantidade" onclick="adjust(${j},1,${review})">+</button><button class="under" onclick="adjust(${j},-${q},${review})">Remover</button></aside></div></div>`,
          )
          .join('') +
          `<p class="row">Itens <b>${cart.reduce((n, x) => n + x.q, 0)}</b></p>` +
          (review
            ? '<p>Simulação de compra. Nenhum pagamento ou pedido será processado.</p><button class="cta black" onclick="finish()">SIMULAR PEDIDO</button>'
            : '<button class="cta black" onclick="bag(true)">REVISAR PEDIDO</button>')
      : '<p>Seu carrinho está vazio.</p><a class="cta black" href="#shop">ADQUIRA JÁ</a>',
    'cart-panel',
  )
}
function finish() {
  cart = []
  save()
  show(
    'SIMULAÇÃO CONCLUÍDA',
    '<p>Nenhum pedido foi enviado e nenhuma cobrança foi feita.</p><a class="under" href="#">VOLTAR AO INÍCIO</a>',
    'cart-panel',
  )
}
const shipping =
  'A loja está em demonstração. Envios e devoluções ainda não estão disponíveis.'
function guide(button) {
  const panel = button.parentElement.nextElementSibling
  panel.hidden = !panel.hidden
  button.setAttribute('aria-expanded', !panel.hidden)
  if (!panel.hidden)
    panel.innerHTML =
      '<p>Contorno do peito em centímetros</p>' +
      sizes
        .map(
          (s, i) =>
            `<div class="row"><b>${s}</b><span>${80 + i * 8}–${88 + i * 8}</span></div>`,
        )
        .join('') +
      '<p>Medidas de exemplo. Confirme o tamanho com a DYNASTY.</p>'
}

function render() {
  observer?.disconnect()
  $('.film video')?.pause()
  clearTimeout(slideTimer)
  modal.close()
  let r = location.hash.slice(1)
  if (/^item[0-2]$/.test(r)) product(+r[4])
  else if (type.includes(r)) category(r)
  else if (r === 'shop') shop(r)
  else if (r === 'lookbook')
    main.innerHTML =
      '<section><h1>LOOKBOOK</h1><p>DROP - DY METALLIC CREST</p><div class="look">' +
      all
        .map(
          (i) =>
            `<a href="#item${i}"><img src="${i === 2 ? flat[i] : pics[i]}.webp" alt="${names[i]}">SHOP ${names[i]}${offer}</a>`,
        )
        .join('') +
      '</div></section>'
  else if (r === 'about')
    main.innerHTML =
      '<section><h1>DYNASTY</h1><p>O leão da DYNASTY estampa as duas camisetas e o boné trucker da coleção DY Metallic Crest.</p><img width="100%" src="street0.webp" alt="DY METALLIC CREST"><a class="cta black" href="#shop">ADQUIRA JÁ</a></section>'
  else home()
  if (!$('.hero')) main.insertAdjacentHTML('afterbegin', homeLink)
  scrollTo(0, r === 'new' ? $('#new').offsetTop - 64 : 0)
  last = -1
  onscroll()
}
onhashchange = render
render()

document.getElementById('copyright-year').textContent = new Date().getFullYear()

function photo(direction) {
  const rail = $('.product .photos')
  if (!rail || !rail.clientWidth) return
  const page = Math.round(rail.scrollLeft / rail.clientWidth)
  rail.scrollTo({
    left: ((page + direction + 2) % 2) * rail.clientWidth,
    behavior: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
      .matches
      ? 'instant'
      : 'smooth',
  })
}
