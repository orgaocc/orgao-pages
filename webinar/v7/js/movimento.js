/* Movimento da v7 (GSAP 3.15.0, ScrollTrigger e SplitText, arquivos locais em js/). Cada coisa anima uma vez e para.
   1. topo, ao abrir (cerca de 1,2 s): carta, logo e selos, título por linhas (o itálico por último), texto, campos em
      cascata e os selos da foto. Quem toca no formulário antes do fim vai direto pro final;
   2. abaixo da dobra (data-m): títulos por palavras saindo da máscara, blocos e cartões em cascata, fotos, polaroides e
      números contando.
   O CSS só esconde com a classe "mexe" no <html>, posta no <head>. Sem GSAP, com erro, com movimento reduzido ou passado o
   tempo de segurança, a classe sai (ou o bloco é mostrado) e a página fica inteira. */
(() => {
  const raiz = document.documentElement;
  const { gsap, ScrollTrigger, SplitText } = window;
  const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduzido.matches || !gsap || !ScrollTrigger || !SplitText) { raiz.classList.remove('mexe'); return; }

  const $$ = (s, de = document) => [...de.querySelectorAll(s)];
  const EASE = 'power3.out';
  const visivel = (el) => el.getClientRects().length > 0;
  const pronto = (el) => el.classList.add('m-ok'); // a partir daqui o CSS não esconde mais o elemento
  const divididos = new Set();
  const contando = new Map();
  let parou = false;

  /* mostra tudo e desliga: usado em qualquer erro e quando a pessoa liga o movimento reduzido */
  function mostrarTudo() {
    parou = true;
    raiz.classList.remove('mexe');
    ScrollTrigger.getAll().forEach((t) => t.kill());
    gsap.globalTimeline.getChildren(true, true, true).forEach((t) => t.kill());
    divididos.forEach((s) => { s.revert(); s.elements.forEach((el) => { el.style.whiteSpace = ''; }); });
    contando.forEach((texto, el) => { el.textContent = texto; });
    $$('[data-topo], [data-topo] *, [data-m], [data-m] *').forEach((el) => {
      if (el.style.length) gsap.set(el, { clearProps: 'transform,opacity,clipPath' });
    });
  }

  /* onde está cada palavra do elemento ({ x, y }): a divisão não pode tirar nenhuma do lugar */
  function lugares(el) {
    const lugar = [], anda = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange();
    while (anda.nextNode()) {
      for (const m of anda.currentNode.data.matchAll(/\S+/g)) {
        r.setStart(anda.currentNode, m.index); r.setEnd(anda.currentNode, m.index + m[0].length);
        const { left: x, top: y } = r.getBoundingClientRect();
        lugar.push({ x, y });
      }
    }
    return lugar;
  }

  /* título: cada palavra sobe de dentro da máscara, linha por linha; o trecho em itálico vem por último.
     Divide só na hora de entrar e desfaz no fim: a quebra das linhas é sempre a do navegador. */
  function titulo(el, tl, quando) {
    const altura = el.offsetHeight, antes = lugares(el);
    const s = SplitText.create(el, { type: 'words', mask: 'words', wordsClass: 'm-palavra' });
    divididos.add(s);
    const desfaz = () => { if (divididos.delete(s)) { s.revert(); el.style.whiteSpace = ''; } };
    /* as palavras viram caixas e o &nbsp; não segura mais uma na outra: enquanto a divisão durar, as quebras são postas à
       mão, nas mesmas palavras de antes (o <br> some no revert) */
    if (s.words.length === antes.length) {
      const ALTO = 8, y = (i) => s.words[i].getBoundingClientRect().top;
      el.style.whiteSpace = 'nowrap';
      for (let i = 1; i < antes.length; i++) {
        if (antes[i].y - antes[i - 1].y > ALTO && y(i) - y(i - 1) < ALTO) s.words[i].parentNode.before(document.createElement('br'));
      }
      lugares(el).forEach((d, i) => { s.words[i].parentNode.style.left = `${antes[i].x - d.x}px`; }); // o espaço entre as caixas varia até 4 px
    }
    const dividido = lugares(el);
    const mudou = Math.abs(el.offsetHeight - altura) > 1 || antes.length !== dividido.length || antes.some((a, i) => Math.abs(a.y - dividido[i].y) > 2);
    if (!s.words.length || mudou) { // a divisão mexeria no layout: entra como bloco
      desfaz();
      tl.fromTo(el, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, clearProps: 'transform,opacity' }, quando);
      pronto(el);
      return;
    }
    const linhas = (palavras) => {
      const tops = [];
      return palavras.map((p) => {
        const y = Math.round(p.parentNode.getBoundingClientRect().top / 8);
        if (!tops.includes(y)) tops.push(y);
        return tops.indexOf(y);
      });
    };
    const normais = s.words.filter((p) => !p.closest('em'));
    const italicas = s.words.filter((p) => p.closest('em'));
    const lN = linhas(normais), lI = linhas(italicas);
    const depois = normais.length ? Math.max(...lN) * 0.08 + 0.2 : 0;
    gsap.set(s.words, { yPercent: 135 });
    pronto(el);
    const entra = (lista, nl, base) => lista.forEach((p, i) => {
      const naLinha = i - nl.indexOf(nl[i]);
      tl.to(p, { yPercent: 0, duration: 0.65 }, quando + base + nl[i] * 0.08 + naLinha * 0.025);
    });
    entra(normais, lN, 0);
    entra(italicas, lI, depois);
    tl.call(desfaz); // no fim de tudo o que está na linha do tempo, volta ao HTML original
  }

  /* número: conta até o valor e termina no texto exato que está no HTML */
  function conta(el, tl, quando) {
    const texto = el.textContent;
    const m = texto.match(/[\d.]+/);
    if (!m) return;
    const fim = Number(m[0].replace(/\./g, ''));
    const v = { n: 0 };
    contando.set(el, texto);
    tl.to(v, {
      n: fim, duration: 0.9, ease: 'power2.out',
      onUpdate: () => { el.textContent = texto.replace(m[0], String(Math.round(v.n)).replace(/\B(?=(\d{3})+$)/g, '.')); },
      onComplete: () => { el.textContent = texto; contando.delete(el); }
    }, quando);
  }

  /* um bloco que entrou na tela, com o atraso da cascata */
  function entra(el, atraso) {
    if (parou || el.classList.contains('m-ok')) return;
    if (!visivel(el) || el.getBoundingClientRect().bottom < 0) { pronto(el); return; } // já passou: aparece direto
    const tl = gsap.timeline({ delay: atraso, defaults: { ease: EASE } });
    const de = { opacity: 0 }, ate = { opacity: 1, duration: 0.7, clearProps: 'transform,opacity' };
    const tipo = el.dataset.m;
    if (tipo === 'titulo') { titulo(el, tl, 0); return; }
    if (tipo === 'foto') {
      tl.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.9, clearProps: 'clipPath' });
    } else if (tipo === 'cena') {
      tl.fromTo(el, { opacity: 0, scale: 1.04 }, { ...ate, scale: 1, duration: 0.9 });
    } else if (tipo === 'polaroide') {
      const giro = gsap.getProperty(el, 'rotation');
      tl.fromTo(el, { opacity: 0, y: 28, rotation: giro * -1 }, { ...ate, y: 0, rotation: giro, duration: 0.9 });
    } else if (tipo === 'print') {
      tl.fromTo(el, { opacity: 0, y: 28, scale: 0.97 }, { ...ate, y: 0, scale: 1 });
    } else {
      tl.fromTo(el, { ...de, y: 28 }, { ...ate, y: 0 });
      // o texto de dentro do cartão chega logo depois dele
      if (tipo === 'cartao') {
        const dentro = $$('h3, p', el);
        tl.fromTo(dentro, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, clearProps: 'transform,opacity' }, 0.18);
      }
      const numero = el.querySelector('[data-conta]');
      if (numero) conta(numero, tl, 0.1);
    }
    pronto(el);
  }

  /* 1. TOPO */
  function topo() {
    const carta = document.querySelector('[data-topo="carta"]');
    const h1 = document.querySelector('[data-topo="titulo"]');
    const foto = document.querySelector('[data-topo="foto"]');
    const pecas = $$('[data-topo="peca"]');
    const campos = $$('[data-topo="campo"]');
    const legendas = $$('[data-topo="legenda"]');
    const todos = $$('[data-topo]');
    const form = document.querySelector('[data-form-inscricao]');
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    const sobe = (y, duration) => [{ opacity: 0, y }, { opacity: 1, y: 0, duration, clearProps: 'transform,opacity' }];
    tl.fromTo(foto, { scale: 1.04 }, { scale: 1, duration: 1.1, clearProps: 'transform' }, 0);
    tl.fromTo(carta, ...sobe(24, 0.5), 0);
    pecas.slice(0, 2).forEach((el, i) => tl.fromTo(el, ...sobe(14, 0.45), 0.1 + i * 0.07));
    titulo(h1, tl, 0.18);
    tl.fromTo(pecas[2], ...sobe(16, 0.45), 0.42);
    campos.forEach((el, i) => tl.fromTo(el, ...sobe(18, 0.45), 0.5 + i * 0.05));
    legendas.forEach((el, i) => tl.fromTo(el, ...sobe(14, 0.4), 0.7 + i * 0.1));
    todos.forEach(pronto);
    // tocou no formulário no meio da entrada: tudo para embaixo do dedo (o clique cai no campo certo) e, ao soltar, vai pro final
    const fim = () => tl.progress(1);
    let apertado = false;
    form.addEventListener('pointerdown', () => { apertado = true; tl.pause(); }, { once: true });
    ['pointerup', 'pointercancel'].forEach((ev) => addEventListener(ev, () => { if (apertado) setTimeout(fim); }, { once: true }));
    form.addEventListener('focusin', () => { if (!apertado) fim(); }, { once: true });
    addEventListener('resize', fim, { once: true });
  }

  /* 2. ABAIXO DA DOBRA */
  function rolagem() {
    const blocos = $$('[data-m]');
    ScrollTrigger.batch(blocos, {
      start: 'top 88%', once: true, interval: 0.08,
      onEnter: (lote) => lote.filter(visivel).forEach((el, i) => entra(el, Math.min(i * 0.09, 0.72)))
    });
    // segurança: o que ficar 2 s na tela sem ter entrado aparece de qualquer jeito
    const vigia = new IntersectionObserver((itens) => itens.forEach((i) => {
      if (!i.isIntersecting) return;
      vigia.unobserve(i.target);
      setTimeout(() => pronto(i.target), 2000);
    }), { rootMargin: '0px 0px -12% 0px' });
    blocos.forEach((el) => vigia.observe(el));
    /* sem ScrollTrigger.refresh() quando as fotos chegam: elas já têm largura e altura no HTML, então nada muda de lugar, e
       o refresh cortava no meio a rolagem suave dos botões até o formulário */
  }

  const segura = (f) => { try { f(); } catch (erro) { mostrarTudo(); console.error(erro); } };

  gsap.registerPlugin(ScrollTrigger, SplitText);
  ScrollTrigger.config({ ignoreMobileResize: true });
  reduzido.addEventListener('change', (e) => { if (e.matches) mostrarTudo(); });

  const fontes = Promise.race([document.fonts ? document.fonts.ready : null, new Promise((ok) => setTimeout(ok, 500))]);
  fontes.then(() => segura(() => {
    // o tempo de segurança do <head> já mostrou a página (conexão lenta): o que está à vista fica como está
    const tarde = !raiz.classList.contains('mexe');
    clearTimeout(window.MEXE_SEGURANCA);
    if (tarde || scrollY > innerHeight / 2) $$('[data-topo]').forEach(pronto);
    else topo();
    if (tarde) $$('[data-m]').forEach((el) => { if (el.getBoundingClientRect().top < innerHeight) pronto(el); });
    raiz.classList.add('mexe');
    rolagem();
  }));
})();
