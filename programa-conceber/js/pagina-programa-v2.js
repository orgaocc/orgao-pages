/* Página do Programa Conceber, direção v5, v2 com o logo antigo (13/12/2026; a v1 congelada segue em pagina-programa.js).
   1. A oferta do momento, por datas fixas deste lançamento (Luan, 13/12/2026), no horário de Brasília:
        até seg 14/12/2026 07:45                 -> grupo: tudo igual ao 2797 (selo, 12x R$ 279,90, R$ 2.797,90, texto
                                                    do botão), mas o botão leva pro grupo VIP da T58 no Sendflow
                                                    (https://sndflw.com/i/pct58-ddt-vip), no lugar do checkout
                                                    (Luan, 13/12: disparo da Elisa antes do carrinho abrir)
        de seg 14/12 07:45 até ter 15/12 07:45   -> 2797, link 1
        de ter 15/12/2026 07:45 em diante        -> 2997, link 2 (sem data de fim)
      A lista de espera (cartão e código) continua, mas só aparece com ?estado=espera.
      Os instantes são absolutos, com o fuso -03:00 escrito, comparados com Date.now(): o fuso do aparelho não muda nada.
      ?estado=grupo, 2797, 2997 ou espera força o estado. Sem JavaScript fica o que está no HTML (2997, link 2).
      Valores e links pelos checkouts da Guru (conferidos em 13/12): detox-inscricao-1 = 12x R$ 279,90 ou R$ 2.797,90;
      detox-inscricao-2 = 12x R$ 299,90 ou R$ 2.997,90. O botão de compra só troca o href, na mesma aba.
   2. O movimento (GSAP 3.15.0 e ScrollTrigger, arquivos locais em js/). Sem as bibliotecas, ou com o movimento
      reduzido, a página fica inteira e parada: o CSS só esconde alguma coisa quando o html ganha a classe "mexe". */

(() => {
  /* ---------- 1. oferta ---------- */
  const OFERTAS = {
    // grupo: o mesmo preço e texto do 2797; só o link do botão vai pro grupo VIP da T58 (campanha [PC][T58] DDTM - VIP)
    'grupo': { parcela: 'R$ 279,90', avista: 'R$ 2.797,90', checkout: 'https://sndflw.com/i/pct58-ddt-vip' },
    '2797': { parcela: 'R$ 279,90', avista: 'R$ 2.797,90', checkout: 'https://conceber.link/detox-inscricao-1' },
    '2997': { parcela: 'R$ 299,90', avista: 'R$ 2.997,90', checkout: 'https://conceber.link/detox-inscricao-2' }
  };
  const ABRE_2797 = Date.parse('2026-12-14T07:45:00-03:00'); // segunda 14/12, 07:45 de Brasília: abre o carrinho
  const ABRE_2997 = Date.parse('2026-12-15T07:45:00-03:00'); // terça 15/12, 07:45 de Brasília
  const estadoPelaHora = (agora) => {
    const t = typeof agora === 'number' ? agora : Date.now();
    if (t < ABRE_2797) return 'grupo'; // desde já até seg 14/12 07:45: botão pro grupo VIP (13/12)
    if (t < ABRE_2997) return '2797';
    return '2997';
  };
  const pedido = new URLSearchParams(location.search).get('estado');
  const estado = ['grupo', '2797', '2997', 'espera'].includes(pedido) ? pedido : estadoPelaHora();
  document.documentElement.dataset.estadoOferta = estado;
  const aberta = document.querySelector('.preco[data-oferta="aberta"]');
  const espera = document.querySelector('.preco[data-oferta="espera"]');
  if (estado === 'espera') {
    if (aberta) aberta.hidden = true;
    if (espera) espera.hidden = false;
    const linha = document.querySelector('[data-fecho-preco]');
    if (linha) linha.textContent = 'Inscrições fechadas neste momento. Entre na lista de espera, logo acima.';
  } else {
    const o = OFERTAS[estado];
    document.querySelectorAll('[data-preco="parcela"]').forEach((el) => { el.textContent = o.parcela; });
    document.querySelectorAll('[data-preco="avista"]').forEach((el) => { el.textContent = o.avista; });
    document.querySelectorAll('[data-checkout]').forEach((a) => { a.href = o.checkout; });
  }

  /* ---------- 1b. perguntas frequentes (13/12) ----------
     Continuam <details>/<summary> (teclado, foco e aberto/fechado vêm do navegador; sem JavaScript abre e fecha como
     sempre). Aqui: todas começam fechadas (no HTML), uma aberta por vez, e a altura cresce e encolhe em 0,4 s com
     power3.out, o texto aparecendo junto. Abrir uma fecha a outra ao mesmo tempo, e a pergunta clicada fica parada na
     tela (a rolagem compensa o que a de cima encolhe). Com movimento reduzido, ou sem o GSAP, troca na hora. */
  const perguntas = [...document.querySelectorAll('.perguntas details')];
  if (perguntas.length) {
    const DURACAO = 0.4;
    const CURVA = 'power3.out';
    const tweens = new Map();
    const instantaneo = () => !window.gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resposta = (d) => d.querySelector(':scope > :not(summary)');
    const limpar = (d) => { d.style.height = ''; d.style.overflow = ''; const r = resposta(d); if (r) r.style.opacity = ''; };
    const parar = (d) => { const t = tweens.get(d); if (t) { t.kill(); tweens.delete(d); } };
    const aberta = (d) => d.open && !d.classList.contains('fechando');

    const abrir = (d) => {
      parar(d);
      const de = d.offsetHeight;
      const estavaFechada = !d.open;
      d.classList.remove('fechando');
      d.open = true;
      if (instantaneo()) { limpar(d); return; }
      d.style.height = '';
      const para = d.offsetHeight;
      d.style.overflow = 'hidden';
      d.style.height = de + 'px';
      const r = resposta(d);
      const t = window.gsap.timeline({ onComplete: () => { tweens.delete(d); limpar(d); } })
        .to(d, { height: para, duration: DURACAO, ease: CURVA }, 0);
      if (r) t.fromTo(r, { opacity: estavaFechada ? 0 : Number(getComputedStyle(r).opacity) }, { opacity: 1, duration: DURACAO, ease: CURVA }, 0);
      tweens.set(d, t);
    };

    const fechar = (d) => {
      parar(d);
      if (instantaneo()) { d.classList.remove('fechando'); d.open = false; limpar(d); return; }
      const de = d.offsetHeight;
      const para = d.querySelector('summary').offsetHeight + (d.offsetHeight - d.clientHeight); // pergunta + fio
      d.classList.add('fechando');
      d.style.overflow = 'hidden';
      d.style.height = de + 'px';
      const r = resposta(d);
      const t = window.gsap.timeline({ onComplete: () => { tweens.delete(d); d.open = false; d.classList.remove('fechando'); limpar(d); } })
        .to(d, { height: para, duration: DURACAO, ease: CURVA }, 0);
      if (r) t.to(r, { opacity: 0, duration: DURACAO * 0.6, ease: CURVA }, 0);
      tweens.set(d, t);
    };

    // a pergunta clicada não sai de baixo do dedo: a cada quadro, a rolagem desfaz o quanto ela subiu
    const segurar = (summary, topo) => {
      const raiz = document.documentElement;
      const corrigir = () => { const dif = summary.getBoundingClientRect().top - topo; if (Math.abs(dif) >= 0.5) window.scrollBy(0, dif); };
      raiz.style.overflowAnchor = 'none'; // o Chrome não compensa por conta própria em cima da nossa conta
      if (instantaneo()) { corrigir(); raiz.style.overflowAnchor = ''; return; }
      window.gsap.ticker.add(corrigir);
      window.gsap.delayedCall(DURACAO + 0.05, () => { window.gsap.ticker.remove(corrigir); corrigir(); raiz.style.overflowAnchor = ''; });
    };

    perguntas.forEach((d) => {
      const summary = d.querySelector('summary');
      summary.addEventListener('click', (e) => {
        e.preventDefault();
        if (aberta(d)) { fechar(d); return; }
        const acima = perguntas.some((o) => o !== d && o.open && (o.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING));
        const topo = summary.getBoundingClientRect().top; // medido antes de qualquer mudança
        perguntas.forEach((o) => { if (o !== d && aberta(o)) fechar(o); });
        abrir(d);
        if (acima) segurar(summary, topo);
      });
    });
  }

  /* ---------- 2. movimento ---------- */
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const raiz = document.documentElement;
  raiz.classList.add('mexe');

  const mm = gsap.matchMedia();

  // a) Entradas discretas: títulos e blocos de texto sobem 14px e aparecem, uma vez, quando o topo chega a 80% da tela
  mm.add('(prefers-reduced-motion: no-preference)', () => {
    gsap.utils.toArray('[data-entra]').forEach((el) => {
      gsap.fromTo(el, { opacity: 0, y: 14 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 80%', once: true }
      });
    });
    // os 7 Pilares, um depois do outro
    ScrollTrigger.batch('[data-pil]', {
      start: 'top 85%', once: true,
      onEnter: (lote) => gsap.fromTo(lote, { opacity: 0, y: 14, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: 'expo.out', stagger: 0.07 })
    });
    gsap.set('[data-pil]', { opacity: 0 });
    // os três ganhos do "Por dentro", em sequência
    const ganhos = gsap.utils.toArray('[data-ganho]');
    if (ganhos.length) {
      gsap.set(ganhos, { opacity: 0 });
      ScrollTrigger.create({
        trigger: ganhos[0], start: 'top 80%', once: true,
        onEnter: () => gsap.fromTo(ganhos, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.16 })
      });
    }
    // antes e depois: os cartões do depois acendem um depois do outro, cada um na frente do seu antes
    const pares = document.querySelector('[data-pares]');
    if (pares) {
      const depois = gsap.utils.toArray('[data-depois]', pares);
      gsap.set(depois, { opacity: 0 });
      ScrollTrigger.create({
        trigger: pares, start: 'top 80%', once: true,
        onEnter: () => gsap.fromTo(depois, { opacity: 0, x: -14, scale: 0.96 }, { opacity: 1, x: 0, scale: 1, duration: 0.9, ease: 'expo.out', stagger: 0.12 })
      });
    }
    // a mesa da espera: as marcas aparecem uma a uma, cada uma junto com a sua frase
    const mesa = document.querySelector('[data-mesa]');
    if (mesa) {
      const marcos = gsap.utils.toArray('[data-marco]', mesa);
      const falas = gsap.utils.toArray('[data-fala]', mesa);
      gsap.set([...marcos, ...falas], { opacity: 0 });
      const tl = gsap.timeline({ paused: true, defaults: { duration: 0.6, ease: 'expo.out' } });
      marcos.forEach((m, i) => {
        tl.fromTo(m, { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1 }, i * 0.35)
          .fromTo(falas[i], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9 }, i * 0.35 + 0.1);
      });
      ScrollTrigger.create({ trigger: mesa, start: 'top 70%', once: true, onEnter: () => tl.play() });
    }
  });

  // b) A faixa rosa embaixo da primeira tela: anda sem parar; dois grupos iguais, a linha anda metade e recomeça
  const faixa = document.querySelector('[data-faixa]');
  if (faixa) {
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const caixa = faixa.parentElement;
      caixa.classList.add('faixa-emenda--anda');
      const grupo = faixa.firstElementChild;
      const anda = gsap.fromTo(faixa, { xPercent: 0 }, { xPercent: -50, ease: 'none', repeat: -1, duration: () => grupo.offsetWidth / 40 });
      const vigia = ScrollTrigger.create({ trigger: caixa, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? anda.play() : anda.pause()) });
      return () => { caixa.classList.remove('faixa-emenda--anda'); vigia.kill(); };
    });
  }

  // c) Os depoimentos: colunas que passam devagar (24px por segundo), em sentidos alternados; param com o mouse em cima
  const parede = document.querySelector('[data-parede]');
  if (parede) {
    mm.add({
      larga: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      celular: '(max-width: 767px) and (prefers-reduced-motion: no-preference)'
    }, (ctx) => {
      const nCols = ctx.conditions.larga ? 4 : 2;
      const itens = [...parede.querySelector(':scope > ul').children];
      const caixa = document.createElement('div');
      caixa.className = 'parede__colunas';
      caixa.style.setProperty('--cols', nCols);
      caixa.setAttribute('role', 'list');
      const colunas = Array.from({ length: nCols }, () => document.createElement('ul'));
      itens.forEach((li, i) => colunas[i % nCols].appendChild(li.cloneNode(true)));
      colunas.forEach((ul) => {
        ul.setAttribute('role', 'presentation');
        [...ul.children].forEach((li) => {
          const copia = li.cloneNode(true);
          copia.setAttribute('aria-hidden', 'true');
          copia.querySelector('img').alt = '';
          ul.appendChild(copia);
        });
        ul.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });
        caixa.appendChild(ul);
      });
      parede.appendChild(caixa);
      parede.classList.add('parede--anda');
      const tweens = colunas.map((ul, i) => {
        const sobe = i % 2 === 0;
        return gsap.fromTo(ul, { yPercent: sobe ? 0 : -50 }, {
          yPercent: sobe ? -50 : 0, ease: 'none', repeat: -1,
          duration: () => (ul.offsetHeight / 2) / 24
        });
      });
      const parar = () => tweens.forEach((t) => t.pause());
      const seguir = () => tweens.forEach((t) => t.play());
      parede.addEventListener('mouseenter', parar);
      parede.addEventListener('mouseleave', seguir);
      parede.addEventListener('touchstart', parar, { passive: true });
      parede.addEventListener('touchend', seguir, { passive: true });
      const vigia = ScrollTrigger.create({ trigger: parede, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? seguir() : parar()) });
      return () => {
        parede.removeEventListener('mouseenter', parar);
        parede.removeEventListener('mouseleave', seguir);
        parede.removeEventListener('touchstart', parar);
        parede.removeEventListener('touchend', seguir);
        vigia.kill();
        parede.classList.remove('parede--anda');
        caixa.remove();
      };
    });
  }

  // d) O destaque da página: no "Por dentro", o bloco das aulas fica preso no meio da tela e as 8 capas passam
  //    numa trilha só, com o contador e a barra andando junto. No celular continua a grade de 2 colunas, parada.
  const aulas = document.querySelector('[data-aulas]');
  if (aulas) {
    mm.add('(min-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)', () => {
      aulas.classList.add('aulas--trilho');
      const trilho = aulas.querySelector('[data-aulas-trilho]');
      const janela = trilho.parentElement;
      const barra = aulas.querySelector('[data-aulas-barra]');
      const n = aulas.querySelector('[data-aulas-n]');
      const total = trilho.children.length;
      const distancia = () => Math.max(0, trilho.scrollWidth - janela.clientWidth + 96);
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: aulas, pin: true, start: 'center center', end: () => '+=' + Math.round(distancia() * 0.75),
          scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: (s) => { n.textContent = String(Math.min(total, 1 + Math.round(s.progress * (total - 1)))).padStart(2, '0'); }
        }
      });
      tl.fromTo(trilho, { x: 0 }, { x: () => -distancia() }, 0)
        .fromTo(barra, { scaleX: 0 }, { scaleX: 1 }, 0);
      return () => { aulas.classList.remove('aulas--trilho'); n.textContent = '01'; };
    });
  }

  // as imagens sem tamanho e as fontes mudam a altura da página: refaz as medidas quando tudo carregou
  window.addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
