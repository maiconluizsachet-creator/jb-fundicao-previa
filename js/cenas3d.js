/* JB Fundição · cenas 3D (Three.js)
   1. topo: o símbolo da JB em metal quente que esfria, e a torre de seis panelas que se empilha e se abre com a rolagem
   2. "da fundição": metal, molde, torno, cor, alça e tampa no ritmo da rolagem
   3. "monte o seu jogo": alça, tampa, cor e tamanhos escolhidos pela pessoa
   As medidas de boca e os litros são os da JB; o desenho é ilustrativo. */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a)), out = t => 1 - (1 - clamp(t)) ** 4, io = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const $ = s => document.querySelector(s), CEL = () => innerWidth < 821;
const PARADO = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- palco: ajusta o tamanho, só trabalha quando aparece ---------- */
function estudio(r, escuro) { // painéis de luz que o metal reflete
  const s = new THREE.Scene(); s.background = new THREE.Color(escuro ? '#0d0e10' : '#a9adb1');
  const luz = (x, y, z, w, h, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  luz(0, 9, 2, 12, 5, '#ffffff', 4); luz(-9, 2, 4, 2.4, 12, '#ffffff', 4.2); luz(9, 1, 2, 3, 10, '#ffb066', escuro ? 6 : 2.4);
  luz(3, 3, 11, 2, 8, '#ffffff', escuro ? 1 : 1.8); luz(-3, 0, 11, 5, 8, '#2a2d30', 1); luz(0, -9, 2, 14, 6, escuro ? '#7a3208' : '#8d9195', 1);
  const p = new THREE.PMREMGenerator(r), t = p.fromScene(s, .02).texture; p.dispose(); return t;
}
function cena(canvas, { fov = 30, escuro = false, exp = 1 } = {}) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio, CEL() ? 1.75 : 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = exp;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(fov, 1, .1, 80); s.environment = estudio(r, escuro);
  let vis = true, last = 0, W = 0, H = 0; const o = { r, s, cam, resize: () => {}, frame: () => {} };
  const size = () => { const b = canvas.parentElement.getBoundingClientRect(); if (!b.width || (b.width === W && b.height === H)) return; W = b.width; H = b.height; r.setSize(W, H, false); cam.aspect = W / H; o.resize(W, H); cam.updateProjectionMatrix(); };
  new ResizeObserver(size).observe(canvas.parentElement);
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '80px' }).observe(canvas.parentElement);
  o.start = () => { size(); requestAnimationFrame(function tick(t) { requestAnimationFrame(tick); const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; if (!vis || document.hidden) return; o.frame(dt, t / 1000); r.render(s, cam); canvas.classList.add('ok'); }); };
  return o;
}
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); return o; };
const torno = (pts, m, n = 72) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), n), m);
const pontos = (n, cor, size) => { const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.PointsMaterial({ color: cor, size, transparent: true, depthWrite: false }), o = new THREE.Points(g, m); o.frustumCulled = false; return { o, m, pos, ok: () => { g.attributes.position.needsUpdate = true; } }; };
function sombra(w, op = .35) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, `rgba(18,20,22,${op})`); g.addColorStop(.55, `rgba(18,20,22,${op * .45})`); g.addColorStop(1, 'rgba(18,20,22,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const m = mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; return m;
}

/* ---------- materiais ---------- */
const tela = f => { let t; return () => { if (t) return t; const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, n); f(x, n); t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }; };
const pintas = tela((x, n) => { for (let i = 0; i < 1500; i++) { x.fillStyle = `rgba(255,255,255,${.25 + Math.random() * .6})`; x.beginPath(); x.ellipse(Math.random() * n, Math.random() * n, .5 + Math.random() * .8, .6 + Math.random() * 1.6, 0, 0, 7); x.fill(); } });
const craquelado = tela((x, n) => { for (let i = 0; i < 5200; i++) { const g = 120 + Math.random() * 135; x.fillStyle = `rgb(${g},${g},${g})`; x.beginPath(); x.ellipse(Math.random() * n, Math.random() * n, 1.5 + Math.random() * 3, 1.5 + Math.random() * 3, Math.random() * 3, 0, 7); x.fill(); } });
const repete = (t, a, b) => { const c = t.clone(); c.repeat.set(a, b); c.needsUpdate = true; return c; };
const usinado = () => new THREE.MeshPhysicalMaterial({ color: '#dfe2e4', metalness: 1, roughness: .2, side: THREE.DoubleSide });
function tinta(nome, hex) {
  if (nome === 'Polido') return new THREE.MeshPhysicalMaterial({ color: '#d3d7da', metalness: 1, roughness: .26, side: THREE.DoubleSide });
  const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: .3, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: .8, side: THREE.DoubleSide });
  if (nome.startsWith('Pigmentado')) { m.emissiveMap = repete(pintas(), 4, 1.4); m.emissive = new THREE.Color('#ffffff'); m.emissiveIntensity = .42; }
  if (nome.startsWith('Craqueado')) { m.bumpMap = repete(craquelado(), 5, 2); m.bumpScale = 1.6; m.roughness = .42; }
  return m;
}
const baquelite = () => new THREE.MeshPhysicalMaterial({ color: '#16171a', roughness: .36, clearcoat: .35, clearcoatRoughness: .3 });
const madeira = () => new THREE.MeshPhysicalMaterial({ color: '#a4622c', roughness: .5, clearcoat: .25, clearcoatRoughness: .4, envMapIntensity: .7 });
const vidro = () => new THREE.MeshPhysicalMaterial({ color: '#e9f3f4', transparent: true, opacity: .26, roughness: .03, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });

/* ---------- a panela, na medida real (1 unidade = 10 cm): boca pelo número, altura pelos litros ---------- */
const altura = d => (window.JB_LITROS[d] || 3) * 1000 / (Math.PI * (d / 2) ** 2) / 10 * 1.16;
const perfil = (r, h) => ({
  fora: [[0, 0], [r * .8, 0], [r * .86, h * .025], [r * .895, h * .1], [r * .97, h * .84]],
  aro: [[r * .97, h * .84], [r, h * .86], [r, h * .92], [r * 1.065, h * .945], [r * 1.07, h * .99], [r * 1.04, h], [r * .95, h]],
  dentro: [[r * .95, h], [r * .935, h * .9], [r * .87, h * .14], [r * .8, .07], [0, .07]]
});
function alca(r, tipo, cor) { // aba que abraça a borda: vazada na fundida, cheia na baquelite e na madeira
  const cheia = tipo !== 'fundida', ro = r * 1.06 + (cheia ? .33 : .34), a = (cheia ? .3 : .28) / r + .04, s = new THREE.Shape();
  s.absarc(0, 0, ro, -a, a, false); s.absarc(0, 0, r, a * 1.05, -a * 1.05, true);
  if (!cheia) { const f = new THREE.Path(), b = a * .68; f.absarc(0, 0, ro - .12, -b, b, false); f.absarc(0, 0, r + .13, b, -b, true); s.holes.push(f); }
  const e = cheia ? .09 : .08, g = new THREE.ExtrudeGeometry(s, { depth: e, bevelEnabled: true, bevelSize: cheia ? .05 : .03, bevelThickness: cheia ? .05 : .03, bevelSegments: 4, curveSegments: 14 });
  g.translate(0, 0, -e / 2); g.rotateX(-Math.PI / 2); return mesh(g, tipo === 'baquelite' ? baquelite() : tipo === 'madeira' ? madeira() : cor);
}
const pomel = (tipo, k) => torno([[0, .34], [.13, .335], [.2, .29], [.205, .23], [.15, .17], [.085, .12], [.085, .06], [.15, .02], [.16, 0], [0, 0]].map(p => [p[0] * k, p[1] * k]), tipo === 'madeira' ? madeira() : baquelite(), 36);
function tampa(r, de, pm, cor) {
  const G = new THREE.Group(), hh = r * .24;
  G.add(torno([[0, hh], [r * .3, hh * .93], [r * .62, hh * .66], [r * .88, hh * .24], [r * .985, .03], [r * .985, 0]], de === 'vidro' ? vidro() : cor));
  const aro = mesh(new THREE.TorusGeometry(r * .985, .028, 10, 72), usinado(), 0, .015); aro.rotation.x = Math.PI / 2; G.add(aro);
  const p = pomel(pm, .8 + r * .22); p.position.y = hh - .015; G.add(p); return G;
}
function panela(d, cor, alcas) {
  const r = d / 20, h = altura(d), G = new THREE.Group(), p = perfil(r, h), metal = usinado();
  G.add(torno(p.fora, cor), torno(p.aro, metal), torno(p.dentro, metal));
  [0, Math.PI].forEach(g => { const a = alca(r, alcas, cor); a.position.y = h * .87; a.rotation.y = g; G.add(a); });
  G.userData = { r, h, d }; return G;
}
const PASSO = .87; // quanto cada panela sobe na torre

/* ---------- 1. topo ---------- */
function simbolo(m, dobra) {
  const L = window.JB_LOGO, G = new THREE.Group(), K = .0036, corpo = new THREE.Group(); corpo.scale.set(K, -K, K); corpo.position.set(-340 * K, 459 * K, 0); G.add(corpo);
  const formas = d => new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="${d}"/></svg>`).paths.flatMap(p => SVGLoader.createShapes(p));
  const ext = (d, depth, z, mat, bevel) => { const g = new THREE.ExtrudeGeometry(formas(d), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * .45, bevelOffset: -bevel * .45, bevelSegments: 6, curveSegments: 30 }); g.translate(0, 0, z); corpo.add(new THREE.Mesh(g, mat)); };
  ext(L.haste, 74, -52, m, 12); ext(L.laco, 104, -52, m, 16); ext(L.dobra, 60, -52, dobra, 6);
  const br = new THREE.MeshBasicMaterial({ color: '#fff6ea' }); ext(L.brilho1, 4, 66, br, 1); ext(L.brilho2, 4, 66, br, 1); return G;
}
function topo() {
  const C = cena($('#hero3d'), { exp: 1.02, fov: 26 }), { s, cam } = C, CORES = window.JB_HERO_CORES;
  const laranja = (c, r) => new THREE.MeshPhysicalMaterial({ color: c, roughness: r, clearcoat: .6, clearcoatRoughness: .12, envMapIntensity: .9, emissive: '#ff5a08', emissiveIntensity: 0, side: THREE.DoubleSide });
  const esmalte = laranja('#ff8a1e', .3), dobra = laranja('#b8620f', .36), M = new THREE.Group(); M.add(simbolo(esmalte, dobra)); s.add(M);
  const cor = tinta('liso', CORES[0][1]), alvo = new THREE.Color(CORES[0][1]), T = new THREE.Group(); s.add(T); let y = 0;
  const pots = [26, 24, 22, 20, 18, 16].map(d => { const p = panela(d, cor, 'baquelite'); p.userData.y = y; y += p.userData.h * PASSO; T.add(p); return p; });
  const ult = pots[5].userData, tp = tampa(ult.r, 'fundida', 'baquelite', cor); tp.userData.y = ult.y + ult.h; T.add(tp);
  const sT = sombra(5.4, .42), sM = sombra(3.4, .3); s.add(sT, sM); sM.scale.set(1, .5, 1);
  const F = pontos(90, '#ff8a2a', .05), fv = Array.from({ length: 90 }, () => [Math.random() * 6.3, .4 + Math.random() * .9, Math.random()]); s.add(F.o); // faíscas do metal quente
  let t0 = null, mx = 0, my = 0, tx = 0, ty = 0, cel = false, k = 0, ab = 0;
  addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener('jb:hero', e => { alvo.set(e.detail); k = 1; });
  C.resize = W => { cel = W < 821; cam.fov = cel ? 30 : 26; };
  C.frame = (dt, t) => {
    if (t0 === null) t0 = PARADO ? t - 9 : t;
    const q = t - t0, e = 1 - Math.exp(-dt * 4), rol = clamp(scrollY / (innerHeight * .85)); ab += (rol - ab) * (1 - Math.exp(-dt * 7)); mx += (tx - mx) * e; my += (ty - my) * e;
    const A = cam.aspect, dist = cel ? Math.max(13.6, 9.6 / A) : Math.max(13.2, 17.5 / A), larg = 2 * dist * Math.tan(cam.fov * Math.PI / 360) * A, xT = larg * (cel ? .19 : .275), xM = larg * (cel ? -.235 : .035);
    cam.position.set(mx * .9, 2.5 + ab * 1.6 - my * .5, dist); cam.lookAt(0, cel ? 1.95 : 1.9, 0);
    // símbolo: chega em brasa no centro, esfria e dá lugar à torre
    const vai = io(seg(q, .9, 2)), frio = seg(q, .2, 2.6); M.position.set(lerp(cel ? 0 : larg * .16, xM, vai), 1.72 + Math.sin(t * .9) * .035 + ab * .5, lerp(1.2, cel ? -.2 : .3, vai)); M.scale.setScalar(lerp(.7, cel ? .86 : 1, out(q / 1.1)));
    M.rotation.set(-my * .14, lerp(-1.5, -.26, out(q / 1.8)) + mx * .5 + Math.sin(t * .5) * .1 - ab * 1.1, 0); esmalte.emissiveIntensity = dobra.emissiveIntensity = .16 + (1 - frio) * 1.4;
    // torre: cada panela cai, assenta e abre com a rolagem
    k *= Math.exp(-dt * 5); T.position.set(xT, -ab * 1.1, 0); T.rotation.y = -.42 + Math.sin(t * .45) * .3 + mx * .6 + ab * .7; T.scale.setScalar((cel ? .86 : .9) * (1 + k * .02));
    const cai = i => { const u = q - 1.15 - i * .2; if (u < .5) return (1 - clamp(u / .5) ** 2) * 7; const v = u - .5; return Math.abs(Math.sin(v * 13)) * .1 * Math.exp(-v * 7); };
    pots.forEach((p, i) => { p.position.y = p.userData.y + cai(i) + i * ab * .42; p.rotation.y = ab * i * .22; }); tp.position.y = tp.userData.y + cai(6.2) + ab * 3.1; tp.rotation.z = ab * -.22;
    sT.position.set(xT, .005 - ab * 1.1, 0); sT.material.opacity = seg(q, 1.4, 2.4) * (1 - ab * .5); sM.position.set(M.position.x, .005, M.position.z); sM.material.opacity = frio * (1 - ab);
    cor.color.lerp(alvo, 1 - Math.exp(-dt * 5));
    fv.forEach(([a, v, f], i) => { const w = (q * v * .5 + f) % 1; F.pos.set([M.position.x + Math.cos(a) * (.5 + w * 1.7), .4 + w * 3.6, M.position.z + Math.sin(a) * .8], i * 3); }); F.ok(); F.m.opacity = (1 - seg(q, 1.2, 3)) * .95;
  };
  C.start(); document.documentElement.classList.add('ok3d');
}

/* ---------- 2. da fundição ---------- */
function moldes(s) { // duas metades de ferro com a boca de entrada em cima
  const ferro = new THREE.MeshStandardMaterial({ color: '#5b6066', roughness: .6, metalness: .4 });
  const metade = (furo, depth) => { const f = new THREE.Shape(); f.moveTo(0, -1.75); f.lineTo(1.95, -1.75); f.lineTo(1.95, 1.75); f.lineTo(0, 1.75); f.lineTo(0, furo); f.absarc(0, 0, furo, Math.PI / 2, -Math.PI / 2, true); f.lineTo(0, -1.75); const m = mesh(new THREE.ExtrudeGeometry(f, { depth, bevelEnabled: false, curveSegments: 40 }), ferro); m.rotation.x = -Math.PI / 2; return m; };
  return [-1, 1].map(d => { const g = new THREE.Group(), a = metade(1.32, 1.54), b = metade(.22, .16); a.position.y = -.12; b.position.y = 1.42; g.add(a, b); if (d < 0) g.scale.x = -1; const eixo = new THREE.Group(); eixo.add(g); s.add(eixo); return g; });
}
function fundicao() {
  const C = cena($('#nasce3d'), { escuro: true, exp: 1.08, fov: 30 }), { s, cam } = C; C.r.localClippingEnabled = true;
  const G = new THREE.Group(); s.add(G); const quente = new THREE.MeshBasicMaterial({ color: '#ffa63d', toneMapped: false }), D = 24, R = D / 20, H = altura(D);
  const cad = new THREE.Group(), banho = mesh(new THREE.CircleGeometry(.84, 48), quente, 0, 1.16); banho.rotation.x = -Math.PI / 2;
  cad.add(torno([[0, 0], [.62, 0], [.82, .2], [.92, 1.25], [1, 1.3], [1, 1.38], [.84, 1.38], [.76, .3], [0, .16]], new THREE.MeshStandardMaterial({ color: '#4a4542', roughness: .9, side: THREE.DoubleSide })), banho); s.add(cad);
  const fio = mesh(new THREE.CylinderGeometry(.075, .05, 1, 14), quente), boca = mesh(new THREE.CircleGeometry(.2, 24), quente, 0, 1.59); boca.rotation.x = -Math.PI / 2; s.add(fio, boca); const molde = moldes(s);
  const bruto = new THREE.MeshPhysicalMaterial({ color: '#8d9093', metalness: .85, roughness: .75, emissive: '#ff4a08', side: THREE.DoubleSide }), liso = usinado(), p = perfil(R, H); liso.emissive = new THREE.Color('#ff4a08');
  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), cor = tinta('liso', '#C3151B'); cor.clippingPlanes = [corte]; const pele = torno(p.fora.map(([a, b]) => [a * 1.006, b]), cor); G.add(torno(p.fora, bruto), torno(p.aro, liso), torno(p.dentro, liso), pele);
  const al = [0, Math.PI].map(g => { const o = new THREE.Group(), a = alca(R, 'madeira'); a.position.y = H * .87; o.rotation.y = g; o.add(a); G.add(o); return a; }), tp = tampa(R, 'vidro', 'madeira'); G.add(tp);
  const fer = new THREE.Group(), ponta = mesh(new THREE.ConeGeometry(.1, .24, 4), new THREE.MeshStandardMaterial({ color: '#e9b85c', metalness: .9, roughness: .3 }), .02); ponta.rotation.z = Math.PI / 2; fer.add(mesh(new THREE.BoxGeometry(1.5, .2, .24), new THREE.MeshStandardMaterial({ color: '#7d8388', metalness: .9, roughness: .35 }), .85), ponta); s.add(fer);
  const cav = pontos(130, '#eef1f3', .05), cv = Array.from({ length: 130 }, () => [.6 + Math.random(), Math.random() - .5, Math.random()]), fai = pontos(90, '#ffb257', .045), fv = Array.from({ length: 90 }, () => [Math.random() * 6.3, .5 + Math.random(), Math.random()]); fai.m.blending = THREE.AdditiveBlending; s.add(cav.o, fai.o);
  const brasa = new THREE.PointLight('#ff7a1c', 0, 14), chao = sombra(7, .8); chao.position.y = -.14; s.add(brasa, new THREE.DirectionalLight('#ffffff', .5), chao);
  const sec = $('#como-nasce'), li = [...sec.querySelectorAll('li')], CRU = new THREE.Color('#8d9093'), BOM = new THREE.Color('#dfe2e4'); let v = 0, giro = 0, cel = false, ult = -1;
  C.resize = W => { cel = W < 821; };
  C.frame = (dt, t) => {
    const b = sec.getBoundingClientRect(), alvo = clamp(-b.top / (b.height - innerHeight)) * 6; v += (alvo - v) * (1 - Math.exp(-dt * 6)); const i = Math.min(5, Math.floor(alvo + .001)); if (i !== ult) { ult = i; li.forEach((l, j) => l.classList.toggle('on', j === i)); }
    const x0 = cel ? 0 : 2 * 11 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect * .2, y0 = cel ? 1.15 : 0, sobe = io(seg(v, 1.9, 2.8)); s.position.set(x0, y0, 0);
    cam.position.set(x0 * .25, lerp(5, 4.1, sobe) + y0 * .4, cel ? Math.max(12.5, 9.3 / cam.aspect) : 11); cam.lookAt(x0 * .25, cel ? .25 : lerp(1.6, .85, sobe), 0);
    // 1 e 2: o cadinho chega, vira e enche o molde
    const sai = io(seg(v, .3, .9)), vira = io(seg(v, .55, 1.1)) * (1 - io(seg(v, 1.75, 2.05))), some = io(seg(v, 1.9, 2.4)); cad.position.set(-1.35 * sai, lerp(.7, 2.35, sai) + some * 6, 0); cad.scale.setScalar(lerp(1.55, 1, sai)); cad.rotation.z = -vira * 1.12; banho.position.y = 1.16 - vira * .12; quente.color.setHSL(.085 + Math.sin(t * 3) * .008, 1, .56 + Math.sin(t * 5) * .03);
    const jorra = seg(v, 1, 1.1) * (1 - seg(v, 1.68, 1.78)); fio.visible = jorra > .01; fio.scale.set(jorra, 1.55, jorra); fio.position.set(0, 2.3, 0); boca.visible = v > 1.05 && v < 2.1; boca.scale.setScalar(jorra * .5 + .6);
    const chega = io(seg(v, .25, .85)), abre = io(seg(v, 2.1, 2.75)); molde.forEach((m, j) => { m.parent.rotation.y = cel ? 0 : Math.PI / 2; m.parent.position.z = -(1 - chega) * 18; m.position.set((j ? 1 : -1) * io(abre) * (cel ? 6.5 : 2.6), cel ? 0 : -io(seg(abre, .2, 1)) * 6.5, 0); m.visible = chega > 0 && abre < 1; });
    // 3 e 4: a peça esfria e vai ao torno
    G.visible = v > 1.9; const tor = seg(v, 3.02, 3.2) * (1 - seg(v, 3.85, 4)), cal = 1 - io(seg(v, 2.35, 3.1)), esc = lerp(1, 1.42, some); giro += dt * (.35 + tor * 16); G.rotation.y = giro; G.scale.setScalar(esc); bruto.emissiveIntensity = liso.emissiveIntensity = cal * .95;
    const l = io(seg(v, 3.1, 3.9)); bruto.roughness = lerp(.78, .24, l); bruto.color.lerpColors(CRU, BOM, l); liso.roughness = lerp(.7, .18, l);
    const yf = lerp(H * esc * .95, .15, l); fer.position.set(R * esc * lerp(1, .93, l) + .06 + (1 - tor) * 3.4, yf, 0); fer.visible = tor > .01; cav.m.opacity = tor;
    cv.forEach(([k, z, f], j) => { const w = (t * k * 1.6 + f) % 1; cav.pos.set([R * esc + .1 + w * k * 1.5, yf + w * .9 - w * w * 2.6, z * 1.2 * w], j * 3); }); cav.ok();
    // 5 e 6: cor por fora, alça e tampa
    const pt = io(seg(v, 4.1, 4.75)), m = io(seg(v, 4.95, 5.35)), q = io(seg(v, 5.25, 5.7)); pele.visible = pt > 0; corte.constant = lerp(-.1, H * esc * .86, pt) + y0; al.forEach(a => { a.position.x = (1 - m) * 3.2; a.visible = m > 0; }); tp.visible = q > 0; tp.position.y = H + (1 - q) * 2.6;
    const fogo = 1 - seg(v, 2.4, 3); fv.forEach(([a, k, f], j) => { const w = (t * k * .6 + f) % 1; fai.pos.set([(v < 1 ? cad.position.x : 0) + Math.cos(a) * (.5 + w), 1.4 + w * 3, Math.sin(a) * .7], j * 3); }); fai.ok(); fai.m.opacity = fogo; brasa.intensity = 30 * fogo + 8 * cal; brasa.position.set(v < 1 ? 0 : 1, 3, 2.4);
  };
  C.start();
}

/* ---------- 3. monte o seu jogo ---------- */
function monte() {
  const canvas = $('#cfg3d'), C = cena(canvas, { exp: 1.02, fov: 28 }), { s, cam } = C, T = new THREE.Group(), ch = sombra(6, .4); s.add(T, ch);
  let pecas = [], tp = null, alt = 3, raio = 1.3, altA = 3, raioA = 1.3, giro = .5, vel = 0, x0 = null, antes = '', tams = new Set(), t = 0;
  const limpa = () => { T.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.emissiveMap?.dispose(); o.material.bumpMap?.dispose(); o.material.dispose(); } }); T.clear(); };
  function montar(c) {
    const chave = [c.alca, c.pomel, c.tampa, c.cor].join(), novo = chave !== antes; antes = chave; limpa(); const cor = tinta(c.cor, c.hex); let y = 0; tp = null;
    pecas = [...c.tam].sort((a, b) => b - a).map((d, i) => { const p = panela(d, cor, c.alca), u = p.userData; Object.assign(u, { y, t: novo ? t + i * .05 : tams.has(d) ? -9 : t, alto: novo ? .5 : 3 }); y += u.h * PASSO; T.add(p); return p; });
    if (pecas.length) { const u = pecas[pecas.length - 1].userData; tp = tampa(u.r, c.tampa, c.pomel, cor); Object.assign(tp.userData, { y: u.y + u.h, t: t + .12, alto: 1 }); T.add(tp); alt = tp.userData.y + .55; raio = pecas[0].userData.r + .5; }
    tams = new Set(c.tam);
  }
  addEventListener('jb:cfg', e => montar(e.detail)); montar(window.JB_CFG);
  canvas.addEventListener('pointerdown', e => { x0 = e.clientX; canvas.setPointerCapture(e.pointerId); }); canvas.addEventListener('pointermove', e => { if (x0 === null) return; vel = (e.clientX - x0) * .012; giro += vel; x0 = e.clientX; });
  const fim = () => { x0 = null; }; canvas.addEventListener('pointerup', fim); canvas.addEventListener('pointercancel', fim);
  C.frame = dt => {
    t += dt; const e = 1 - Math.exp(-dt * 5); altA += (alt - altA) * e; raioA += (raio - raioA) * e; if (x0 === null) { giro += dt * .28 + vel; vel *= Math.exp(-dt * 4); } T.rotation.y = giro;
    [...pecas, tp].filter(Boolean).forEach(({ position, userData: u }) => { const k = clamp((t - u.t) / .45); position.y = u.y + (1 - k * k) * u.alto; });
    const tan = Math.tan(cam.fov * Math.PI / 360), d = Math.max((altA * .5 + .42) / tan, (raioA + .35) / tan / cam.aspect) + raioA; cam.position.set(0, altA * .5 + d * .2, d); cam.lookAt(0, altA * .47, 0); ch.scale.setScalar(raioA / 1.7);
  };
  C.start();
}

/* cada cena monta perto de aparecer e falha sozinha, sem derrubar a página */
const seguro = (f, n) => { try { f(); } catch (e) { console.error(`cena 3D (${n}):`, e); document.documentElement.classList.add('sem3d'); } };
const perto = (sel, f, n) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); seguro(f, n); } }, { rootMargin: '900px' }); o.observe($(sel)); };
seguro(topo, 'topo'); perto('#como-nasce', fundicao, 'fundição'); perto('#monte', monte, 'monte');
