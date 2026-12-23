/* JB Fundição · conversa do site
   Funciona no próprio navegador, sem servidor e sem custo: reconhece o assunto pelas palavras, responde com o que a JB
   publicou (catálogo e comentários do Instagram) e anota o pedido. O que não souber entra no resumo para o WhatsApp.
   Para ensinar uma resposta nova: acrescente uma linha em TEMAS. */
(() => {
  const WA = '5546984126461', $ = s => document.querySelector(s), CAT = window.JB_CAT, LIT = window.JB_LITROS, num = n => n.toFixed(2).replace('.', ',');
  const norm = s => ' ' + s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/(\d),(\d)/g, '$1.$2').replace(/[^\w\s/.]/g, ' ').replace(/\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  const S = { quem: '', peca: '', tam: '', cor: '', qt: '', cidade: '', nome: '', duvidas: [], falas: [], espera: '' };
  const PEDIR = ['Quero um orçamento', 'Vocês entregam?', 'Qual tamanho escolher?'];
  const fotos = (f, n = 4) => CAT.filter(f).filter((p, i, a) => i % Math.max(1, Math.floor(a.length / n)) === 0).slice(0, n).map(p => p.id);

  /* peças: nome no resumo, palavras, fotos, resposta */
  const PECAS = [
    ['Chaleira', 'chaleira chaleiras bule', fotos(p => p.l === 7, 5), 'As chaleiras são fundidas, de 1,5 litro, pintadas por fora e usinadas por dentro. Temos 5 cores no catálogo.'],
    ['Caldeirão', 'caldeirao caldeiroes', fotos(p => p.l === 8), 'O caldeirão é o nº 24, com alça fundida e pegador de baquelite, em 4 acabamentos.'],
    ['Linha industrial', 'industrial industria restaurante lanchonete ravioli agnoline capeletti grill sanduicheira gingisca polenteira polenta grelha churrasco', fotos(p => p.l === 9, 9), 'Na linha industrial temos forma de ravioli e de agnoline, caçarolas nº 36 e 42, sanduicheira grill, gingiscã, polenteira e grelha 2 em 1.'],
    ['Jogo de caçarolas', 'jogo jogos conjunto kit', fotos(p => p.jogo && p.l < 7), 'Os jogos têm 4 peças (18 a 24), 5 peças (16 a 24) ou 6 peças (16 a 26). Você também pode montar o jogo só com os tamanhos que quiser.'],
    ['Caçarola por unidade', 'avulsa avulso unidade cacarola cacarolas panela panelas panelao', fotos(p => !p.jogo && p.l < 7), 'Vendemos por unidade, da nº 16 à nº 32, com tampa fundida ou de vidro.']
  ];
  const CORES = [['Vermelho', 'vermelho vermelha', 5], ['Preto', 'preto preta', 2], ['Craqueado preto', 'craqueado craqueada', 1], ['Marrom', 'marrom chocolate', 4], ['Rosa', 'rosa pink', 6], ['Azul', 'azul', 10], ['Tiffany', 'tiffany', 12], ['Verde', 'verde', 13], ['Amarelo', 'amarelo amarela', 14], ['Roxo', 'roxo roxa', 9], ['Grafite', 'grafite', 3], ['Polido', 'polido polida', 0]];
  const FORA = ['frigideira', 'pressao', 'leiteira', 'pipoqueira', 'wok', 'assadeira', 'omeleteira', 'espagueteira', 'cuscuzeira', 'fervedor'];

  /* assuntos: [chave, palavras ou trechos, resposta, sugestões, o que perguntar] · trecho com espaço vale mais que palavra solta */
  const TEMAS = [
    ['saude', ['faz mal', 'saude', 'toxico', 'toxica', 'cancer', 'alzheimer', 'solta aluminio', 'libera aluminio', 'anvisa', 'teflon'], 'Sobre saúde eu não respondo por aqui, porque é assunto para resposta certa. Anotei a pergunta para a equipe. O que posso dizer é que as caçarolas têm o registro 001361/2020, avaliado pelo OCP-0041 ABRACE.', PEDIR],
    ['inducao', ['inducao', 'cooktop', 'cook top', 'vitroceramica'], 'As panelas deste catálogo são para fogão a gás, a lenha e elétrico. Para indução, fale com a equipe antes de comprar.', PEDIR],
    ['fogao', ['fogao', 'lenha', 'a gas', 'eletrico', 'convencional', 'forno', 'fogareiro'], 'Pode usar em fogão a gás, a lenha e elétrico. No fogão a lenha, prefira as polidas ou as craqueadas, porque a cor clara é mais restrita.', PEDIR],
    ['lavar', ['lava loucas', 'lava louca', 'lavar', 'limpar', 'maquina de lavar', 'esponja', 'arear'], 'Na lava-louças depende da orientação da sua máquina e do sabão usado. Na dúvida, lave à mão.', PEDIR],
    ['cuidado', ['cuidado', 'cuidar', 'pintura', 'descasca', 'mancha', 'desbota', 'conservar', 'queima a pintura', 'dura quanto', 'durabilidade'], 'A dica da JB é usar a boca do fogão do tamanho do fundo da panela. A chama que sobe pela lateral é o que mais castiga a pintura.', PEDIR],
    ['peso', ['pesada', 'pesadas', 'pesado', 'leve', 'leves', 'peso', 'quantos quilos', 'quilos', 'grossa', 'espessura', 'fina'], 'São as pesadas: 2,5 mm de espessura. O jogo de 6 peças tem cerca de 10 kg.', PEDIR],
    ['alca', ['alca', 'alcas', 'cabo', 'baquelite', 'madeira', 'esquenta', 'queima a mao', 'pomel', 'pegador'], 'Há três alças. A fundida é de alumínio, então use um pano. A de baquelite é de um material próprio para utensílio doméstico e protege a mão. E há a de madeira.', ['Montar em 3D', 'Quero um orçamento']],
    ['tampa', ['tampa', 'tampas', 'vidro', 'temperado'], 'A tampa pode ser de alumínio fundido, como a panela, ou de vidro temperado.', ['Montar em 3D', 'Quero um orçamento']],
    ['tamanho', ['tamanho', 'tamanhos', 'litro', 'litros', 'capacidade', 'quantas pessoas', 'medida', 'medidas', 'diametro', 'numero da panela', 'cabe quanto'], `O número é a boca em centímetros. Em litros: ${Object.entries(LIT).map(([t, l]) => `nº ${t} = ${num(l)}`).join(' · ')}.`, ['Montar em 3D', 'Quero um orçamento']],
    ['material', ['material', 'feita de', 'feito de', 'aluminio', 'fundido', 'fundida', 'ferro', 'antiaderente', 'ceramica'], 'É alumínio fundido: usinado por dentro e, nas coloridas, pintado por fora.', PEDIR],
    ['atacado', ['atacado', 'revender', 'revenda', 'revendedor', 'lojista', 'loja', 'supermercado', 'distribuidor', 'representante', 'cnpj', 'por quantidade'], 'Atendemos lojas no Paraná, em Santa Catarina, no Rio Grande do Sul e no Mato Grosso do Sul, por venda direta e representantes. As condições a equipe passa pelo WhatsApp.', []],
    ['minimo', ['pedido minimo', 'minimo', 'quantidade minima'], 'No varejo dá para levar uma panela só. O pedido mínimo do atacado eu não sei dizer: a equipe confirma.', PEDIR],
    ['shopee', ['shopee', 'mercado livre', 'site de compra', 'comprar pela internet', 'comprar online', 'onde compro', 'onde comprar', 'como comprar', 'como faco para comprar', 'loja virtual'], 'Você pode pedir pelo WhatsApp, direto com a fábrica, ou comprar na loja da JB na Shopee: shopee.com.br/panelasjb.', PEDIR],
    ['preco', ['quanto custa', 'quanto fica', 'quanto sai', 'quanto e', 'qual o valor', 'preco', 'precos', 'valor', 'valores', 'orcamento', 'custa', 'barato', 'desconto', 'tabela', 'promocao'], null, []],
    ['prazo', ['prazo', 'demora', 'quanto tempo', 'chega quando', 'urgente', 'pronta entrega', 'estoque'], 'O prazo depende da peça, da quantidade e da cidade. A equipe confirma no orçamento. Qual é a sua cidade?', [], 'cidade'],
    ['entrega', ['entrega', 'entregam', 'entregar', 'frete', 'envia', 'enviam', 'correio', 'correios', 'manda para', 'outra cidade', 'outro estado', 'todo brasil', 'todo o brasil', 'vendem para', 'chega em'], 'No varejo, enviamos para todo o Brasil. No atacado, atendemos PR, SC, RS e MS. Qual é a sua cidade?', [], 'cidade'],
    ['pagamento', ['pagamento', 'pagar', 'pix', 'cartao', 'parcela', 'parcelar', 'parcelado', 'boleto', 'vezes', 'juros'], 'As formas de pagamento e as parcelas a equipe confirma no orçamento.', PEDIR],
    ['garantia', ['garantia', 'troca', 'trocar', 'defeito', 'devolver', 'devolucao'], 'Garantia e troca eu não sei detalhar por aqui. Anotei para a equipe responder.', PEDIR],
    ['reposicao', ['so a tampa', 'tampa avulsa', 'so a alca', 'peca de reposicao', 'reposicao', 'trocar a alca', 'conserto', 'consertar'], 'Sobre tampa ou alça de reposição, a equipe confirma se tem para o seu modelo. Anotei a pergunta.', PEDIR],
    ['horario', ['horario', 'aberto', 'abre', 'fecha', 'que horas', 'sabado', 'domingo', 'funciona', 'funcionamento', 'atendem'], 'O atendimento é de segunda a sexta, das 8h às 18h.', PEDIR],
    ['endereco', ['onde fica', 'onde ficam', 'endereco', 'localizacao', 'onde voces', 'fica onde', 'loja fisica', 'visitar', 'retirar', 'buscar', 'de onde'], 'A fábrica fica na Rua Vicente Setembrino Palottin, 163, bairro Padre Ulrico, em Francisco Beltrão-PR. Para retirar no local, combine antes com a equipe.', PEDIR],
    ['pessoa', ['falar com', 'atendente', 'humano', 'pessoa de verdade', 'telefone', 'whatsapp', 'zap', 'contato', 'ligar', 'email', 'e mail'], 'Claro. WhatsApp (46) 98412-6461, telefone (46) 3524-4701 ou contato@fundicaojb.com.br. O botão verde aqui embaixo já leva o resumo da conversa.', ['Quero um orçamento']],
    ['historia', ['quem sao', 'historia', 'desde quando', 'quantos anos', 'fabrica propria', 'familia', 'dono', 'fabricam', 'fabricante', 'confiavel', 'confianca'], 'A JB é uma fábrica familiar de Francisco Beltrão-PR, desde 1997. Funde, usina, pinta e monta as próprias panelas.', PEDIR],
    ['registro', ['inmetro', 'certificado', 'certificacao', 'registro', 'selo', 'abrace'], 'As caçarolas têm o registro 001361/2020, avaliado pelo OCP-0041 ABRACE.', PEDIR],
    ['catalogo', ['catalogo', 'modelos', 'fotos', 'instagram', 'insta', 'ver mais', 'cores', 'quais cores'], 'O catálogo está aqui no site, com as 222 peças, código e ficha. Dá para filtrar por linha e por cor.', ['Ver o catálogo', 'Montar em 3D']],
    ['robo', ['robo', 'voce e uma pessoa', 'inteligencia artificial', 'automatico', 'quem e voce'], 'Sou o atendimento automático do site. Respondo as dúvidas mais comuns e passo o resto para a equipe da JB, já resumido.', PEDIR],
    ['obrigado', ['obrigado', 'obrigada', 'valeu', 'agradeco', 'brigada'], 'Eu que agradeço! Se quiser fechar o pedido, o botão verde leva o resumo para a JB.', []],
    ['tchau', ['tchau', 'ate mais', 'ate logo'], 'Até logo! A conversa fica aqui enquanto a página estiver aberta.', []],
    ['oi', ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'opa', 'oie'], 'Oi! As panelas são para a sua casa ou para a sua loja?', ['Para casa', 'Para loja', 'Restaurante']]
  ];
  const PARA_EQUIPE = ['saude', 'garantia', 'reposicao', 'minimo', 'pagamento', 'prazo'];

  /* aceita um erro de digitação em palavra de 5 letras ou mais */
  const CERTAS = new Set(['festa', 'conta', 'minha', 'minhas', 'pesca', 'forma', 'ponto', 'tempo', 'campo', 'verdade', 'grande', 'grandes', 'mesma', 'mesmo', 'certo', 'preto', 'preta', ...TEMAS.flatMap(x => x[1]).filter(w => !w.includes(' '))]);
  const quase = (a, b) => {
    if (a === b || a === b + 's' || b === a + 's') return true;
    if (CERTAS.has(a) || a.length < 5 || b.length < 5 || Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, err = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++err > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return err + (a.length - i) + (b.length - j) <= 1;
  };
  const tem = (t, k) => k.includes(' ') ? (t.includes(` ${k} `) ? 3 : 0) : (t.trim().split(' ').some(w => quase(w, k)) ? 1 : 0);
  const achar = (t, arr) => arr.filter(x => (Array.isArray(x[1]) ? x[1] : x[1].split(' ')).some(k => tem(t, k)));
  const cap = s => s.trim().replace(/(^|\s)\p{L}/gu, c => c.toUpperCase());

  function anotar(raw, t) {
    const novo = [], limpo = raw.trim(); let m; const set = (k, v) => { if (v && S[k] !== v) { S[k] = v; novo.push(k); } };
    if (/ (loja|revender|revenda|lojista|atacado|supermercado|cnpj) /.test(t)) set('quem', 'loja'); else if (/ (restaurante|lanchonete|cozinha industrial|buffet) /.test(t)) set('quem', 'restaurante ou cozinha grande'); else if (/ (casa|minha cozinha|uso proprio|presente) /.test(t)) set('quem', / presente /.test(t) ? 'presente' : 'casa');
    const tams = [...t.matchAll(/ (?:n|no|numero|num|tamanho|panela|cacarola|de|da|a)? ?(16|18|20|22|24|26|28|30|32|36|42)(?: cm| centimetros)?(?= )/g)].map(x => +x[1]), unidade = / (\d{1,4}) (?:unidades?|un|pecas?|jogos?|panelas?|conjuntos?|chaleiras?|caldeiroes?|caixas?) /, q = / (com|de|tem|nas?) \d{1,2} (pecas?|panelas?|unidades?) /.test(t) && !/ (quero|preciso|manda|separa) (de )?\d/.test(t) ? null : t.match(unidade);
    if (q) set('qt', q[1]); else if (S.espera === 'qt' && (m = t.match(/ (\d{1,4}) /))) set('qt', m[1]);
    const tam = S.espera === 'qt' ? [] : tams.filter(x => !(q && +q[1] === x) && !new RegExp(` ${x} (anos|dias|x|vezes|reais|horas) `).test(t)); if (tam.length) set('tam', [...new Set(tam)].map(x => `nº ${x}`).join(', '));
    if ((m = limpo.match(/(?:meu nome é|me chamo|aqui é (?:a|o)|sou (?:a|o)) ([\p{L}]+(?: [\p{Lu}][\p{L}]+)?)/iu))) set('nome', cap(m[1]));
    if ((m = limpo.match(/(?:sou de|moro em|cidade é|aqui de|aqui em|entregam? em|enviam? para|vendem para|manda[m]? para|para a cidade de|frete para) (?:[oa] )?([\p{Lu}][\p{L}]+(?: (?:d[aeo]s? )?[\p{Lu}][\p{L}]+)*(?:[ -/]+[A-Z]{2})?)/u))) set('cidade', m[1]);
    else if (S.espera === 'cidade' && limpo.length < 45 && !/\?/.test(limpo) && !achar(t, TEMAS).length) set('cidade', cap(limpo).replace(/\b([A-Za-z]{2})$/, (x, u) => /\s|-|\//.test(limpo.slice(-3, -2)) ? u.toUpperCase() : x));
    const p = achar(t, PECAS), c = achar(t, CORES); if (p.length > 1) p.splice(0, p.length, ...p.filter(x => x[0] !== 'Caçarola por unidade' || / (avulsa|avulso|unidade) /.test(t)));
    if (p.length) S.peca = [...new Set([...S.peca.split(', ').filter(Boolean), ...p.map(x => x[0])])].join(', '); if (c.length) set('cor', c.map(x => x[0]).join(', '));
    return { novo, p, c, tam };
  }

  const resumo = () => {
    const l = ['Olá, JB! Conversei com o atendimento do site.', ''];
    [['nome', 'Meu nome'], ['quem', 'Para'], ['peca', 'Peça'], ['tam', 'Tamanho'], ['cor', 'Cor'], ['qt', 'Quantidade'], ['cidade', 'Cidade']].forEach(([k, n]) => { if (S[k]) l.push(`• ${n}: ${S[k]}`); });
    if (S.duvidas.length) l.push('', 'Falta responder:', ...S.duvidas.slice(-4).map(d => `• ${d}`));
    const f = S.falas.filter(x => !S.duvidas.includes(x) && x.length > 3).slice(-5); if (f.length) l.push('', 'O que eu escrevi:', ...f.map(x => `• ${x}`));
    return l.join('\n').slice(0, 1500).trim();
  };
  const falta = () => !S.quem ? ['É para a sua casa ou para a sua loja?', ['Para casa', 'Para loja', 'Restaurante'], 'quem'] : !S.peca ? ['O que você procura?', ['Jogo de panelas', 'Panela por unidade', 'Chaleira', 'Caldeirão'], 'peca'] : S.quem === 'loja' && !S.qt ? ['Quantas peças para começar?', ['10 peças', '50 peças', '100 peças'], 'qt'] : !S.cidade ? ['Qual é a sua cidade?', [], 'cidade'] : null;
  const fechar = antes => ({ t: `${antes ? antes + '\n\n' : ''}Tenho o que a JB precisa para começar. Confira e envie:`, sum: true, sug: ['Qual tamanho escolher?', 'Em que fogão posso usar?'] });

  function responder(raw) {
    const t = norm(raw), estava = S.espera, { novo, p, c, tam } = anotar(raw, t); S.falas.push(raw.trim()); S.espera = '';
    if (/ montar em 3d /.test(t)) return { t: 'Pronto, é logo aqui atrás. Escolha alça, tampa, cor e tamanhos.', ir: '#monte' };
    if (/ ver o catalogo /.test(t)) return { t: 'Pronto, abri o catálogo aqui atrás.', ir: '#catalogo' };
    const cod = [...t.matchAll(/ (\d{3,4})(?= )/g)].map(m => CAT.filter(x => x.ref.split('/').includes(m[1]))).find(x => x.length); // código do catálogo
    if (cod && !/ (pecas|unidades|jogos) /.test(t)) { S.peca = [S.peca, `${cod[0].n}, cód. ${cod[0].ref}`].filter(Boolean).join(', '); return { t: cod.length > 1 ? `Esse código aparece em ${cod.length} cores no catálogo: ${cod.map(x => x.cor).join(' e ')}. Diga a cor no pedido.` : `O código é este: ${cod[0].n}, ${cod[0].l < 9 ? cod[0].cor.toLowerCase() : 'linha industrial'}. Toque na foto para ver a ficha.`, fotos: cod.map(x => x.id), sug: PEDIR }; }
    const nota = x => x[1].reduce((s, k) => s + tem(t, k), 0), hits = TEMAS.map(x => [nota(x), x]).filter(x => x[0]).sort((a, b) => b[0] - a[0]);
    const forte = hits.filter(([, x]) => (x[0] !== 'oi' || hits.length === 1) && !(x[0] === 'tampa' && hits.some(h => h[1][0] === 'reposicao')) && !(x[0] === 'material' && hits.length > 1) && !(x[0] === 'historia' && hits.length > 1) && !(x[0] === 'tamanho' && tam.length)).slice(0, 2).map(x => x[1]), txt = []; let sug = [], fs = [];
    const orc = forte.some(x => x[0] === 'preco'), outros = forte.filter(x => x[0] !== 'preco'), fora = FORA.filter(k => tem(t, k));
    if (fora.length) { S.duvidas.push(raw.trim()); return { t: fora.includes('pipoqueira') ? 'Pipoqueira a JB não faz. Posso ajudar com panela, chaleira ou caldeirão?' : 'Essa peça não está no catálogo do site. Anotei para a equipe dizer se tem.', sug: ['Ver o catálogo', ...PEDIR.slice(0, 2)], sum: !fora.includes('pipoqueira') }; }
    if (outros.some(x => PARA_EQUIPE.includes(x[0]))) S.duvidas.push(raw.trim());
    if (tam.length) txt.push(tam.map(x => LIT[x] ? `A nº ${x} tem ${num(LIT[x])} litros.` : `A nº ${x} é da linha industrial.`).join(' '));
    if (p.length && !['cidade', 'qt'].includes(estava) && !outros.length) { if (!tam.length) txt.push(p[0][3]); fs = p[0][2]; }
    if (c.length) { const y = c[0][2]; fs = fotos(x => x.c === y && x.l < 9 && (!p.length || p[0][0] !== 'Chaleira' || x.l === 7)); if (!txt.length && !outros.length) txt.push(`Tem em ${c[0][0].toLowerCase()}, sim. Veja alguns:`); }
    outros.forEach(x => { if (x[0] === 'oi' && (p.length || novo.length)) return; txt.push(S.cidade ? x[2].replace(' Qual é a sua cidade?', '') : x[2]); sug = x[3]; if (x[4] && !S[x[4]]) S.espera = x[4]; });
    if (orc) txt.unshift('O valor muda com a alça, a tampa, a cor e o tamanho, por isso o preço certo vem da fábrica. Eu já deixo o pedido pronto.');
    const anotou = novo.length > 0 || p.length > 0, segue = orc || (outros.length ? novo.some(k => k !== 'tam' && k !== 'cor') : anotou || estava);
    if (!txt.length && !anotou) {
      const q = / (sim|nao|ok|certo|isso|pode|claro|ta|beleza|nao sei|tanto faz) $/.test(t) && t.length < 22 && falta(); if (q) { S.espera = q[2]; return { t: q[0], sug: q[1] }; }
      S.duvidas.push(raw.trim());
      return { t: S.duvidas.length > 1 ? 'Essa também é melhor a equipe responder. Já juntei tudo no resumo, é só tocar no botão verde.' : 'Essa eu não sei responder com certeza, e prefiro não inventar. Anotei para a equipe da JB. Toque no botão verde para enviar o resumo, ou continue perguntando.', sug: PEDIR, sum: true };
    }
    if (segue && !S.espera && !outros.some(x => ['obrigado', 'tchau', 'pessoa'].includes(x[0]))) { const q = falta(); if (!q) return { ...fechar(txt.join('\n\n')), fotos: fs }; if (!txt.length) txt.push('Anotado.'); txt.push(q[0]); sug = q[1]; S.espera = q[2]; }
    return { t: txt.join('\n\n'), sug: sug.length ? sug : S.espera === 'cidade' ? [] : PEDIR, fotos: fs };
  }

  /* ---------- tela ---------- */
  const box = $('#chat'), log = $('#chL'), sugEl = $('#chS'), btn = $('#chB'), byId = Object.fromEntries(CAT.map(x => [x.id, x]));
  const add = (el, cls) => { const d = document.createElement('div'); d.className = cls; d.textContent = el; log.append(d); log.scrollTop = log.scrollHeight; return d; };
  const sugerir = a => { sugEl.replaceChildren(...(a || []).map(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => enviar(s)); return b; })); };
  const link = () => { $('#chW').href = `https://wa.me/${WA}?text=${encodeURIComponent(resumo())}`; };
  let fila = Promise.resolve();
  function enviar(raw) {
    if (!raw.trim()) return; add(raw.trim(), 'msg me'); sugerir([]);
    fila = fila.then(async () => {
      const r = responder(raw); link(); const d = add('', 'msg dots'); d.innerHTML = '<i></i><i></i><i></i>'; await new Promise(k => setTimeout(k, 480)); d.remove(); add(r.t, 'msg');
      const fs = (r.fotos || []).map(i => byId[i]).filter(Boolean);
      if (fs.length) { const w = add('', 'minis'); fs.forEach(x => { const b = document.createElement('button'), im = document.createElement('img'); b.type = 'button'; im.src = `assets/cat/${x.id}.webp`; im.alt = ''; b.append(im, x.l < 9 ? `${x.n}, ${x.cor.toLowerCase()}` : x.n); b.addEventListener('click', () => window.JB_PRODUTO(x.id)); w.append(b); }); log.scrollTop = log.scrollHeight; }
      if (r.sum) add(resumo(), 'msg sum'); sugerir(r.sug);
      if (r.ir) { if (innerWidth < 821) fecharChat(); document.querySelector(r.ir).scrollIntoView(); }
    }).catch(e => { console.error('conversa:', e); add('Tive um problema aqui. Fale direto com a JB pelo botão verde.', 'msg'); });
  }
  function abrir() {
    box.hidden = false; btn.hidden = true; btn.setAttribute('aria-expanded', true); $('#chI').focus();
    if (!log.children.length) { add('Oi! Pergunte sobre peças, tamanhos, entrega ou atacado. Pode mandar o código também.', 'msg'); sugerir(['Quero um orçamento', 'Qual tamanho escolher?', 'Quero revender', 'Em que fogão posso usar?']); link(); }
  }
  function fecharChat() { box.hidden = true; btn.hidden = false; btn.setAttribute('aria-expanded', false); btn.focus({ preventScroll: true }); }
  btn.addEventListener('click', abrir); document.querySelectorAll('[data-chat]').forEach(b => b.addEventListener('click', abrir)); $('#chX').addEventListener('click', fecharChat);
  box.addEventListener('keydown', e => { if (e.key === 'Escape') fecharChat(); });
  $('#chF').addEventListener('submit', e => { e.preventDefault(); const i = $('#chI'); enviar(i.value); i.value = ''; });
  window.JB_CHAT = { responder, resumo, S }; // usado nos testes
})();
