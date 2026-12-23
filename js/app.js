/* JB Fundição · interações do site */
(() => {
  const WA = '5546984126461', MAIL = 'contato@fundicaojb.com.br';
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = m => `https://wa.me/${WA}?text=${encodeURIComponent(m)}`, mail = m => `mailto:${MAIL}?subject=${encodeURIComponent('Orçamento pelo site')}&body=${encodeURIComponent(m)}`;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), num = n => n.toFixed(2).replace('.', ',');
  const CAT = window.JB_CAT, CORES = window.JB_CORES, LIN = window.JB_LINHAS, LIT = window.JB_LITROS, byId = Object.fromEntries(CAT.map(p => [p.id, p]));
  const src = id => `assets/cat/${id}.webp`, press = (els, on) => els.forEach(x => x.setAttribute('aria-pressed', x === on));
  const temCor = p => p.l < 9, resumo = p => [p.n, temCor(p) && p.cor, p.l < 7 && p.linha.toLowerCase(), `cód. ${p.ref}`].filter(Boolean).join(' · ');
  const swatch = (c, on, extra = '') => `<button type="button" style="--c:${c[1]}" title="${c[0]}" aria-label="${c[0]}" aria-pressed="${on}"${extra}></button>`;

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- cabeçalho ---------- */
  const hdr = $('#hdr'), nav = $('#nav'), bg = $('#burger');
  const menu = o => { nav.classList.toggle('open', o); bg.setAttribute('aria-expanded', o); onScroll(); };
  const onScroll = () => { hdr.classList.toggle('on', scrollY > 20 || nav.classList.contains('open')); $('#chB').classList.toggle('off', scrollY < innerHeight * .4); };
  bg.addEventListener('click', () => menu(!nav.classList.contains('open')));
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const navIo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('a', nav).forEach(a => a.classList.toggle('act', a.hash === '#' + e.target.id)); }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main > section').forEach(s => navIo.observe(s)); $$('a', nav).forEach(a => a.addEventListener('click', () => menu(false)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .06 });
  $$('.rv').forEach(el => io.observe(el));

  /* ---------- cor da torre do topo ---------- */
  const HC = window.JB_HERO_CORES = [CORES[5], CORES[2], CORES[12], CORES[13], CORES[14], CORES[6]];
  $('#hCor').innerHTML = HC.map((c, i) => swatch(c, !i)).join('');
  $$('#hCor button').forEach((b, i) => b.addEventListener('click', () => { press($$('#hCor button'), b); dispatchEvent(new CustomEvent('jb:hero', { detail: HC[i][1] })); }));

  /* ---------- janelas (foco e tecla Esc) ---------- */
  let back = null, openEl = null;
  const tocar = el => $$('video.pv', el).forEach(v => { if (v.parentElement.on !== false) v.play().catch(() => {}); });
  const show = el => {
    if (openEl) openEl.hidden = true; else back = document.activeElement;
    openEl = el; el.hidden = false; document.body.style.overflow = 'hidden'; $$('video.pv').forEach(v => v.pause()); $('.x', el).focus();
  };
  const hide = () => {
    if (!openEl) return; const el = openEl; openEl = null; el.hidden = true; document.body.style.overflow = '';
    if (el.id === 'vm') { $('#vmBox').innerHTML = ''; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
    if (back) back.focus({ preventScroll: true }); tocar(document);
  };
  $$('.md,.dw').forEach(m => m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) hide(); }));
  addEventListener('keydown', e => {
    if (!openEl) return;
    if (e.key === 'Escape') return hide();
    if (e.key !== 'Tab') return;
    const f = $$('button,a[href],input,video,iframe', openEl).filter(x => x.offsetParent); if (!f.length) return;
    const a = f[0], z = f[f.length - 1]; // mantém o foco dentro da janela
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  });

  /* ---------- minha lista, com quantidade ---------- */
  const KEY = 'jb-fundicao-lista'; let list = {};
  try { list = Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(KEY) || '{}')).filter(([i, n]) => byId[i] && n > 0)); } catch (e) { list = {}; }
  const itens = () => Object.entries(list).map(([i, n]) => `• ${n}x ${resumo(byId[i])}`).join('\n');
  function drawList(bump) {
    const ids = Object.keys(list), n = ids.length; $('#lstN').textContent = n; $('#lst').setAttribute('aria-label', `Minha lista: ${n} ${n === 1 ? 'item' : 'itens'}`);
    if (bump) { const b = $('#lst'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
    $$('[data-add]').forEach(b => {
      const on = !!list[b.dataset.add], p = byId[b.dataset.add]; b.setAttribute('aria-pressed', on);
      if (b.classList.contains('add')) b.setAttribute('aria-label', `${on ? 'Tirar da' : 'Pôr na'} lista: ${resumo(p)}`); else b.textContent = on ? 'Tirar da lista' : 'Pôr na lista';
    });
    $('#dwUl').innerHTML = ids.map(i => `<li><img src="${src(i)}" alt=""><div><b>${esc(byId[i].n)}</b><br><small>${temCor(byId[i]) ? esc(byId[i].cor) + ' · ' : ''}cód. ${byId[i].ref}</small></div><div class="qt"><button type="button" data-q="-1" data-id="${i}" aria-label="Diminuir ${esc(byId[i].n)}">−</button><span>${list[i]}</span><button type="button" data-q="1" data-id="${i}" aria-label="Aumentar ${esc(byId[i].n)}">+</button></div></li>`).join('') || '<li class="empty">Sua lista está vazia. Toque no + das peças que interessam e peça o preço de todas juntas.</li>';
    const m = `Olá, JB! Montei esta lista no site e quero um orçamento:\n\n${itens()}\n\nÉ para casa ou loja: \nMinha cidade: `;
    [['#dwWa', wa], ['#dwMail', mail]].forEach(([s, f]) => { $(s).hidden = !n; $(s).href = f(m); });
    dispatchEvent(new Event('jb:lista'));
  }
  const setList = (id, n) => {
    const { [id]: _, ...resto } = list; list = n > 0 ? { ...list, [id]: Math.min(n, 9999) } : resto;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* navegação privada: a lista vale só nesta visita */ }
    drawList(true);
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-add]'), q = e.target.closest('[data-q]'), p = e.target.closest('[data-prod]');
    if (a) setList(a.dataset.add, list[a.dataset.add] ? 0 : 1);
    else if (q) { const { id, q: d } = q.dataset; setList(id, list[id] + +d); ($(`#dw [data-id="${id}"][data-q="${d}"]`) || $('#dw .x')).focus(); }
    else if (p) product(p.dataset.prod);
  });
  $('#lst').addEventListener('click', () => show($('#dw')));

  /* ---------- catálogo ---------- */
  const PLUS = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>', PAG = 16;
  const F = { l: -1, c: -1, tipo: '', q: '' }; let ate = PAG;
  const capa = l => src((CAT.find(p => p.l === l && p.jogo && p.c === [13, 14, 5, 12, 10, 6, 4][l]) || CAT.find(p => p.l === l && p.c === 5 && l < 9) || CAT.find(p => p.l === l)).id);
  $('#cats').innerHTML = [-1, ...LIN.keys()].map(l => `<button type="button" data-l="${l}" aria-pressed="${l < 0}"><img src="${l < 0 ? src('p10-694') : capa(l)}" alt=""><span>${l < 0 ? 'Todas' : LIN[l].curto}</span><small>${l < 0 ? CAT.length : CAT.filter(p => p.l === l).length}</small></button>`).join('');
  $('#fTipo').innerHTML = [['', 'Tudo'], ['jogo', 'Jogos'], ['un', 'Por unidade']].map(([k, n]) => `<button type="button" data-t="${k}" aria-pressed="${!k}">${n}</button>`).join('');
  $('#fCor').innerHTML = CORES.map((c, i) => swatch(c, false, ` data-c="${i}"`)).join('');
  const mudar = o => { Object.assign(F, o); ate = PAG; press($$('#cats button'), $(`#cats [data-l="${F.l}"]`)); press($$('#fTipo button'), $(`#fTipo [data-t="${F.tipo}"]`)); press($$('#fCor button'), $(`#fCor [data-c="${F.c}"]`)); drawCat(); };
  const clica = (sel, f) => $(sel).addEventListener('click', e => { const b = e.target.closest('button'); if (b) f(b.dataset); });
  clica('#cats', d => mudar({ l: +d.l })); clica('#fTipo', d => mudar({ tipo: d.t })); clica('#fCor', d => mudar({ c: F.c === +d.c ? -1 : +d.c }));
  $('#q').addEventListener('input', e => mudar({ q: plain(e.target.value.trim()) }));
  $('#cLimpa').addEventListener('click', () => { $('#q').value = ''; mudar({ l: -1, c: -1, tipo: '', q: '' }); });
  const indice = new Map(CAT.map(p => [p.id, plain(`${p.n} ${p.linha} ${temCor(p) ? p.cor : ''} ${p.det} ${p.ref.replaceAll('/', ' ')} ${p.jogo ? 'jogo conjunto kit' : 'avulsa unidade'} ${p.t.map(t => `n${t} ${t}cm`).join(' ')} panela`)]));
  const acha = p => (F.l < 0 || p.l === F.l) && (F.c < 0 || (temCor(p) && p.c === F.c)) && (!F.tipo || (F.tipo === 'jogo') === p.jogo) && (!F.q || F.q.split(/\s+/).every(w => ` ${indice.get(p.id)}`.includes(/^\d+$/.test(w) ? ` ${w}` : w)));
  // na vitrine aberta, mistura as linhas para mostrar a variedade logo de cara
  const vitrine = (() => {
    const g = LIN.map((_, l) => { const a = CAT.filter(p => p.l === l), n = a.length, passo = [7, 11, 5, 3].find(k => n % k) || 1; return a.map((_, i) => a[(l * 4 + 9 + i * passo) % n]); }), o = [];
    for (let i = 0; o.length < CAT.length; i++) g.forEach(a => { if (a[i]) o.push(a[i]); }); return o;
  })();
  const card = p => `<article class="card"><button type="button" class="ph" data-prod="${p.id}" aria-label="Ver ficha: ${esc(resumo(p))}"><img src="${src(p.id)}" alt="${esc(`${p.n}${temCor(p) ? ', ' + p.cor : ''}`)}" loading="lazy"></button>
      <div class="tx"><div><h3>${esc(p.n)}</h3><p>${temCor(p) ? `<i class="cor" style="--c:${p.hex}"></i>${p.cor}<br>` : ''}${p.l < 7 ? `${p.linha}<br>` : ''}Cód. ${p.ref.replaceAll('/', ' / ')}</p></div><button type="button" class="add" data-add="${p.id}">${PLUS}</button></div></article>`;
  function drawCat() {
    const livre = F.l < 0 && F.c < 0 && !F.tipo && !F.q, hit = (livre ? vitrine : CAT).filter(acha), cut = hit.slice(0, ate);
    $('#grid').innerHTML = cut.map(card).join('') || `<div class="none"><h3>Não achei essa peça no catálogo</h3><p>Limpe os filtros ou pergunte para a fábrica.</p><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Olá, JB! Procurei "${$('#q').value || 'uma peça'}" no site e não achei. Vocês fazem?`)}">Perguntar no WhatsApp</a></div>`;
    $('#cN').textContent = `${hit.length} ${hit.length === 1 ? 'peça' : 'peças'}`; $('#cLimpa').hidden = livre; $('#more').hidden = cut.length === hit.length; drawList();
  }
  $('#mMais').addEventListener('click', () => { ate += PAG; drawCat(); }); $('#mTudo').addEventListener('click', () => { ate = CAT.length; drawCat(); });
  window.JB_FILTRO = o => { $('#q').value = ''; mudar({ l: -1, c: -1, tipo: '', q: '', ...o }); $('#catalogo').scrollIntoView(); };

  /* ficha técnica */
  function ficha(p) {
    const L = LIN[p.l], refs = p.ref.split('/'), porTam = refs.length > 1 && refs.length === p.t.length;
    const vidroOuFundida = p.l === 0 && !p.jogo && p.pg <= 9, madeiraOuEscura = p.pg === 45 && p.cor === 'Tiffany'; // o catálogo se contradiz nestas: não afirmar
    return [
      [refs.length > 1 ? 'Códigos' : 'Código', porTam ? p.t.map((t, i) => `nº ${t}: ${refs[i]}`).join(' · ') : p.ref],
      temCor(p) && ['Cor', p.cor], p.l < 7 && ['Linha', L.n],
      p.t.length && p.l < 9 && ['Tamanhos', p.t.map(t => p.l < 7 ? `nº ${t} (${num(LIT[t])} L)` : `nº ${t}`).join(' · ')],
      p.jogo && ['Soma', `${num(p.t.reduce((s, t) => s + LIT[t], 0))} litros em ${p.t.length} panelas`],
      L.tampa && ['Tampa', vidroOuFundida ? 'A confirmar no orçamento: fundida ou de vidro' : L.tampa], L.alca && ['Alça', madeiraOuEscura ? 'A confirmar no orçamento: madeira ou baquelite' : L.alca], L.pomel && ['Pegador', L.pomel],
      ['Material', 'Alumínio fundido'], p.l < 7 && ['Espessura', '2,5 mm'], p.l < 7 && ['Registro', '001361/2020, OCP-0041 ABRACE'], p.det && ['Detalhe', p.det]
    ].filter(Boolean);
  }
  function product(id) {
    const p = byId[id], irmas = p.l < 9 ? CAT.filter(x => x.l === p.l && x.t.join() === p.t.join() && x.n === p.n) : [];
    $('#pdBox').innerHTML = `<button type="button" class="x" aria-label="Fechar">×</button><div class="pd-i"><img src="${src(p.id)}" alt="${esc(p.n)}"></div>
      <div class="pd-t"><h2 id="pdT">${esc(p.n)}</h2><dl class="fic">${ficha(p).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
      ${irmas.length > 1 ? `<div><p class="lb">Outras cores desta linha</p><div class="irmas">${irmas.map(x => swatch([x.cor, x.hex], x === p, ` data-prod="${x.id}"`)).join('')}</div></div>` : ''}
      <div class="duo"><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Olá, JB! Vi no site e quero um orçamento:\n\n• ${resumo(p)}\n\nQuantidade: \nMinha cidade: `)}">Pedir orçamento</a><button type="button" class="btn line" data-add="${p.id}"></button></div></div>`;
    drawList(); show($('#pd'));
  }
  window.JB_PRODUTO = product; drawCat();

  /* ---------- monte o seu jogo ---------- */
  (() => {
    const c = window.JB_CFG = { alca: 'baquelite', tampa: 'vidro', pomel: 'baquelite', cor: '', hex: '', tam: [18, 20, 22, 24] }; let ic = 5, igual = null;
    const linha = () => c.alca === 'baquelite' ? (c.tampa === 'vidro' ? 4 : 3) : c.alca === 'madeira' ? (c.tampa === 'vidro' ? 6 : 5) : c.tampa === 'vidro' ? 2 : c.pomel === 'madeira' ? 1 : 0;
    const seg = (sel, arr, k) => { const el = $(sel); el.innerHTML = arr.map(([v, n]) => `<button type="button" data-v="${v}">${n}</button>`).join(''); clica(sel, d => { c[k] = d.v; upd(); }); };
    seg('#cAlca', [['baquelite', 'Baquelite'], ['madeira', 'Madeira'], ['fundida', 'Fundida']], 'alca'); seg('#cTampa', [['vidro', 'Vidro'], ['fundida', 'Fundida']], 'tampa'); seg('#cPomel', [['baquelite', 'Baquelite'], ['madeira', 'Madeira']], 'pomel');
    $('#cTam').innerHTML = Object.keys(LIT).map(t => `<button type="button" data-v="${t}" aria-label="Número ${t}, ${num(LIT[t])} litros">${t}</button>`).join('');
    clica('#cTam', d => { const t = +d.v; if (c.tam.includes(t)) { if (c.tam.length > 1) c.tam = c.tam.filter(x => x !== t); } else c.tam = [...c.tam, t].sort((a, b) => a - b); upd(); });
    clica('#cAt', d => { c.tam = d.t.split(',').map(Number); upd(); }); clica('#cCor', d => { ic = +d.v; upd(); });
    function upd() {
      if (c.alca !== 'fundida') c.pomel = c.alca; else if (c.tampa === 'vidro') c.pomel = 'baquelite';
      const l = linha(), cores = [...new Set(CAT.filter(p => p.l === l).map(p => p.c))].sort((a, b) => a - b); if (!cores.includes(ic)) ic = cores.includes(5) ? 5 : cores[0]; [c.cor, c.hex] = CORES[ic];
      $('#cPomelF').hidden = c.alca !== 'fundida' || c.tampa === 'vidro'; [['#cAlca', c.alca], ['#cTampa', c.tampa], ['#cPomel', c.pomel]].forEach(([s, v]) => press($$(`${s} button`), $(`${s} [data-v="${v}"]`)));
      $('#cCor').innerHTML = cores.map(i => swatch(CORES[i], i === ic, ` data-v="${i}"`)).join(''); $('#cCorN').textContent = c.cor; $$('#cTam button').forEach(b => b.setAttribute('aria-pressed', c.tam.includes(+b.dataset.v)));
      const soma = c.tam.reduce((s, t) => s + LIT[t], 0), n = c.tam.length; $('#cLit').textContent = `${num(soma)} L`; $('#cQtd').textContent = n === 1 ? 'em 1 panela' : `somados em ${n} panelas`;
      igual = CAT.find(p => p.l === l && p.c === ic && p.t.join() === c.tam.join()) || null;
      $('#cBate').innerHTML = igual ? `Está no catálogo: <b>cód. ${igual.ref.replaceAll('/', ' / ')}</b>` : 'Jogo sob medida: a fábrica confirma se tem esses tamanhos nesta cor.';
      $('#cAdd').hidden = !igual; $('.duo', $('#monte')).style.gridTemplateColumns = igual ? '' : '1fr'; if (igual) { $('#cAdd').dataset.add = igual.id; drawList(); } else delete $('#cAdd').dataset.add;
      $('#cWa').href = wa(`Olá, JB! Montei este jogo no site e quero um orçamento:\n\n• Linha: ${LIN[l].n}\n• Cor: ${c.cor}\n• Tamanhos: ${c.tam.map(t => `nº ${t}`).join(', ')} (${num(soma)} litros)${igual ? `\n• Código: ${igual.ref}` : ''}\n\nMinha cidade: `);
      dispatchEvent(new CustomEvent('jb:cfg', { detail: { ...c, tam: [...c.tam] } }));
    }
    upd();
  })();

  /* ---------- vídeo em tela cheia, sem sair do site ---------- */
  function viewer(r) {
    $('#vmBox').innerHTML = r.v ? `<video src="assets/v/f/${r.code}.mp4" poster="assets/v/p/${r.code}.jpg" controls autoplay playsinline></video>` : `<iframe src="https://www.instagram.com/reel/${r.code}/embed/" title="${esc(r.title)}" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
    $('#vmT').textContent = r.title; $('#vmWa').href = wa(`Olá, JB! Vi no site o vídeo "${r.title}" e quero saber mais.`); show($('#vm'));
    const v = $('#vmBox video'); if (!v) return;
    if ($('#vm').requestFullscreen) $('#vm').requestFullscreen().catch(() => {});
    v.play().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && openEl && openEl.id === 'vm') hide(); });
  // regra do dono: as prévias tocam desde a abertura da página; o observador só retoma se o navegador tiver pausado
  const vis = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !openEl) tocar(e.target); }), { rootMargin: '300px' });

  /* parede curva: a pessoa fica do lado de dentro e os vídeos passam em volta, sem parar */
  function parede(R) {
    const arc = $('#arc'), el = $('#arcIn'), N = Math.max(R.length, 18), A = 360 / N; let raio = 900, meia = 900, ang = 0, x0 = null, a0 = 0, moved = false, last = 0;
    el.innerHTML = Array.from({ length: N }, (_, i) => R[i % R.length]).map((r, i) => `<button type="button" class="vc" data-i="${i % R.length}" aria-label="Assistir: ${esc(r.title)}">${r.v ? `<video class="pv" muted autoplay loop playsinline preload="auto" poster="assets/v/p/${r.code}.jpg" src="assets/v/p/${r.code}.mp4"></video>` : `<img src="assets/reels/${r.code}.jpg" alt="">`}<span>${esc(r.title)}</span></button>`).join('');
    const vs = $$('.vc', el); $$('video.pv', el).forEach(v => { v.muted = true; v.play().catch(() => {}); }); vis.observe(arc);
    const medir = () => { const w = vs[0].offsetWidth; raio = (w + 18) / 2 / Math.tan(Math.PI / N); meia = arc.clientWidth / 2 + w * 1.4; vs.forEach((b, i) => { b.style.transform = `rotateY(${i * A}deg) translateZ(${-raio}px)`; }); };
    new ResizeObserver(medir).observe(arc); medir();
    vs.forEach(b => b.addEventListener('click', () => { if (!moved) viewer(R[+b.dataset.i]); }));
    vs.forEach((b, i) => b.addEventListener('focus', () => { if (b.matches(':focus-visible')) ang = -i * A; }));
    arc.addEventListener('pointerdown', e => { x0 = e.clientX; a0 = ang; moved = false; }); arc.addEventListener('dragstart', e => e.preventDefault());
    addEventListener('pointermove', e => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 6) moved = true; ang = a0 - d / raio * 57.3; });
    const end = () => { x0 = null; }; addEventListener('pointerup', end); addEventListener('pointercancel', end);
    requestAnimationFrame(function tick(t) {
      const dt = Math.min(.05, (t - last) / 1000); last = t; requestAnimationFrame(tick); if (openEl) return;
      if (x0 === null) ang += 2.6 * dt; el.style.transform = `translateZ(${raio * .8}px) rotateY(${ang}deg)`;
      vs.forEach((b, i) => { // só os vídeos à vista, e os próximos a entrar, gastam processador; quem entra já chega tocando
        const g = (((i * A + ang + 180) % 360) + 360) % 360 - 180, rad = g / 57.3, z = raio * (.8 - Math.cos(rad)), on = Math.abs(g) < 80 && Math.abs(raio * Math.sin(rad)) * 1300 / Math.max(200, 1300 - z) < meia;
        if (on === b.on) return; b.on = on; b.style.visibility = on ? '' : 'hidden'; const v = $('video', b); if (!v) return; if (on) v.play().catch(() => {}); else v.pause();
      });
    });
  }
  fetch('data/reels.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).catch(() => window.JB_REELS).then(parede);

  /* ---------- mapa de onde atende ---------- */
  (() => {
    const M = window.JB_MAPA, sul = ['PR', 'SC', 'RS', 'MS'], x = 523.6, y = 784.5;
    $('#mapa').innerHTML = Object.entries(M).sort(([a], [b]) => sul.includes(a) - sul.includes(b)).map(([u, d]) => `<path${sul.includes(u) ? ' class="s"' : ''} d="${d}"/>`).join('') + `<circle class="pulso" style="--cx:${x}px;--cy:${y}px" cx="${x}" cy="${y}" r="12"/><circle cx="${x}" cy="${y}" r="9"/>`;
  })();

  /* ---------- pedido em quatro passos: a primeira resposta muda as outras ---------- */
  (() => {
    const FOGAO = ['Seu fogão', 'fogao', ['Gás', 'Lenha', 'Elétrico', 'Indução']], ALCA = ['Alça preferida', 'alca', ['Baquelite', 'Madeira', 'Fundida', 'Tanto faz']];
    const QUEM = {
      casa: { n: 'Minha casa', m: 'para a minha casa', t2: 'O que falta na sua cozinha?', o2: ['Jogo completo', 'Panela por unidade', 'Chaleira', 'Caldeirão', 'Ainda não sei'], t3: 'Como você cozinha?', g: [FOGAO, ALCA] },
      loja: { n: 'Minha loja', m: 'para revender', t2: 'O que você quer vender?', o2: ['Jogos de caçarola', 'Panelas por unidade', 'Chaleiras', 'Caldeirões', 'Linha industrial', 'Quero conhecer tudo'], t3: 'Como é a sua loja?', g: [['Tipo de loja', 'tipo', ['Utilidades', 'Supermercado', 'Atacado', 'Loja on-line', 'Outra']]], qt: ['Quantas peças para começar', [5, 10, 20, 30, 50, 100, 200, 300, 500]] },
      cozinha: { n: 'Restaurante ou cozinha grande', m: 'para cozinha profissional', t2: 'O que a sua cozinha usa?', o2: ['Caçarola nº 36 ou 42', 'Forma de ravioli ou agnoline', 'Sanduicheira grill', 'Gingiscã', 'Polenteira', 'Grelha', 'Caçarolas nº 28 a 32'], t3: 'Quanto você precisa?', g: [FOGAO], qt: ['Quantidade', [1, 2, 3, 5, 10, 20, 50]] },
      presente: { n: 'Um presente', m: 'para presente', t2: 'O que combina com a pessoa?', o2: ['Jogo completo', 'Panela por unidade', 'Chaleira', 'Me ajudem a escolher'], t3: 'Como é a pessoa?', g: [['Cor que ela gosta', 'cor', ['Vermelho', 'Preto', 'Tiffany', 'Rosa', 'Marrom', 'Polido']], ALCA] }
    };
    const f = $('#qf'), st = $$('.st', f); let cur = 0, d = { quem: '', o: [], g: {}, qt: 0 };
    $('#q1').innerHTML = Object.entries(QUEM).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="false">${v.n}</button>`).join('');
    const nItens = () => Object.keys(list).length;
    const texto = () => {
      const v = Object.fromEntries(new FormData(f)), Q = QUEM[d.quem];
      return [`Olá, JB! Quero um orçamento${Q ? ` ${Q.m}` : ''}.`, '', d.o.length && `Procuro: ${d.o.join(', ')}`, ...(Q ? Q.g.map(([n, k]) => d.g[k] && `${n}: ${d.g[k]}`) : []), Q && Q.qt && cur > 1 && `${Q.qt[0]}: ${Q.qt[1][d.qt]}${d.qt === Q.qt[1].length - 1 ? ' ou mais' : ''}`, v.nome && v.nome.trim() && `Meu nome: ${v.nome.trim()}`, v.cidade && v.cidade.trim() && `Cidade: ${v.cidade.trim()}`, v.msg && v.msg.trim() && `\n${v.msg.trim()}`, cur === 3 && v.lista && nItens() && `\nMinha lista:\n${itens()}`].filter((x, i) => i === 1 || x).join('\n').trim();
    };
    const draw = () => { $('#qPv').textContent = texto(); };
    function passos() {
      const Q = QUEM[d.quem]; $('#q2T').textContent = Q.t2; $('#q2').innerHTML = Q.o2.map(o => `<button type="button" aria-pressed="false">${o}</button>`).join(''); $('#q3T').textContent = Q.t3;
      $('#q3').innerHTML = Q.g.map(([n, k, ops]) => `<p class="lb">${n}</p><div class="opts" data-g="${k}" role="group" aria-label="${n}" style="margin-bottom:20px">${ops.map(o => `<button type="button" aria-pressed="false">${o}</button>`).join('')}</div>`).join('') + (Q.qt ? `<label class="lb" for="qQt">${Q.qt[0]} <output id="qQo">${Q.qt[1][0]}</output></label><input type="range" id="qQt" min="0" max="${Q.qt[1].length - 1}" value="0">` : '');
    }
    const quem = k => { d = { quem: k, o: [], g: {}, qt: 0 }; press($$('#q1 button'), $(`#q1 [data-k="${k}"]`)); passos(); draw(); };
    const go = (n, foco) => {
      cur = n; st.forEach((s, i) => { s.hidden = i !== n; }); $('#qBar').style.width = `${(n + 1) * 25}%`; $('#qBack').hidden = !n; $('#qMail').hidden = n !== 3; $('#qErr').textContent = '';
      $('#qNext').textContent = n === 3 ? 'Enviar pelo WhatsApp' : 'Continuar'; $('#qNext').className = `btn ${n === 3 ? 'wa' : 'lar'}`; const k = nItens(); $('#qLst').hidden = !k; $('#qLst span').textContent = `Mandar junto a minha lista (${k} ${k === 1 ? 'item' : 'itens'})`; draw(); if (foco) $('button,input', st[n]).focus({ preventScroll: true });
    };
    clica('#q1', x => { quem(x.k); setTimeout(() => { if (cur === 0) go(1, true); }, 260); });
    $('#q2').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const t = b.textContent, on = d.o.includes(t); d.o = on ? d.o.filter(x => x !== t) : [...d.o, t]; b.setAttribute('aria-pressed', !on); draw(); });
    $('#q3').addEventListener('click', e => { const b = e.target.closest('[data-g] button'); if (!b) return; const g = b.parentElement; d.g = { ...d.g, [g.dataset.g]: b.textContent }; press($$('button', g), b); draw(); });
    $('#q3').addEventListener('input', e => { if (e.target.id !== 'qQt') return; const q = QUEM[d.quem].qt[1]; d.qt = +e.target.value; $('#qQo').textContent = `${q[d.qt]}${d.qt === q.length - 1 ? ' ou mais' : ''}`; draw(); });
    f.addEventListener('input', draw); $('#qBack').addEventListener('click', () => go(cur - 1, true)); addEventListener('jb:lista', () => { if (cur === 3) go(3); });
    const err = t => { $('#qErr').textContent = t; return false; };
    const pronto = () => { const bad = $$('[required]', f).filter(i => { const b = !i.value.trim(); i.closest('label').classList.toggle('bad', b); return b; }); if (!bad.length) { err(''); return true; } bad[0].focus(); return err('Escreva o seu nome e a sua cidade.'); };
    f.addEventListener('submit', e => {
      e.preventDefault();
      if (cur === 0 && !d.quem) return err('Escolha uma opção para continuar.');
      if (cur === 1 && !d.o.length) return err('Marque pelo menos uma opção.');
      if (cur < 3) return go(cur + 1, true);
      if (pronto()) window.open(wa(texto()), '_blank', 'noopener');
    });
    $('#qMail').addEventListener('click', () => { if (pronto()) location.href = mail(texto()); });
    window.JB_PEDIDO = { quem: k => { quem(k); go(1); $('#pedido').scrollIntoView(); }, texto }; go(0);
  })();

  /* ---------- copiar e horário ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copiado'; } catch (e) { b.textContent = 'Não copiou'; }
    setTimeout(() => { b.textContent = 'Copiar'; }, 1800);
  }));
  // aberto agora: segunda a sexta, 8h às 18h, horário de Brasília (feriado não entra na conta)
  const open = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const o = !['Sat', 'Sun'].includes(p.weekday) && +p.hour >= 8 && +p.hour < 18;
    $$('.badge').forEach(b => { b.textContent = o ? 'Aberto agora' : 'Fechado agora'; b.classList.toggle('off', !o); });
  };
  open(); setInterval(open, 60000);
})();
