/* Movimento da V5 (GSAP 3.15.0 e ScrollTrigger, arquivos locais). Pouco e discreto, é página de captura:
   1. títulos e blocos sobem 14 px e aparecem, uma vez (a primeira tela não anima: o formulário nasce pronto);
   2. a faixa das alunas passa sem parar a 32 px/s, para com o mouse ou o dedo em cima e fora da tela;
   3. os depoimentos passam em colunas, devagar, em sentidos alternados (como a página do Programa Conceber).
   Sem as bibliotecas, ou com movimento reduzido, a página fica inteira e parada (o CSS só esconde com a classe "mexe"). */
(() => {
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('mexe');
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // 1. entradas: os itens do bento em sequência; o resto, cada bloco no seu tempo
    ScrollTrigger.batch('[data-entra]', {
      start: 'top 85%', once: true,
      onEnter: (lote) => gsap.fromTo(lote, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.08, overwrite: true })
    });

    // 2. a faixa das alunas: duplica as fotos (a cópia some pro leitor de tela) e anda metade do trilho, sem salto
    const caixa = document.querySelector('[data-alunas]');
    const trilho = caixa && caixa.querySelector('[data-alunas-trilho]');
    if (!trilho) return;
    const originais = [...trilho.children];
    originais.forEach((img) => {
      const copia = img.cloneNode(true);
      copia.alt = '';
      copia.setAttribute('aria-hidden', 'true');
      copia.setAttribute('data-copia', '');
      trilho.appendChild(copia);
    });
    caixa.classList.add('alunas--anda');
    const anda = gsap.fromTo(trilho, { xPercent: 0 }, { xPercent: -50, ease: 'none', repeat: -1, duration: () => (trilho.scrollWidth / 2) / 32 });
    const parar = () => anda.pause();
    const seguir = () => anda.play();
    caixa.addEventListener('mouseenter', parar);
    caixa.addEventListener('mouseleave', seguir);
    caixa.addEventListener('touchstart', parar, { passive: true });
    caixa.addEventListener('touchend', seguir, { passive: true });
    const vigia = ScrollTrigger.create({ trigger: caixa, start: 'top bottom', end: 'bottom top', onToggle: (s) => (s.isActive ? seguir() : parar()) });
    return () => {
      vigia.kill();
      caixa.removeEventListener('mouseenter', parar);
      caixa.removeEventListener('mouseleave', seguir);
      caixa.removeEventListener('touchstart', parar);
      caixa.removeEventListener('touchend', seguir);
      trilho.querySelectorAll('[data-copia]').forEach((c) => c.remove());
      caixa.classList.remove('alunas--anda');
    };
  });

  // 3. os depoimentos: colunas que passam devagar (24 px/s), uma subindo e a do lado descendo; param com o mouse ou
  //    o dedo em cima e fora da tela. Os 15 prints entram todos no giro; a segunda volta de cada coluna é cópia
  //    escondida do leitor de tela e do teclado. Sem movimento, fica a lista parada com tudo à vista.
  const parede = document.querySelector('[data-parede]');
  if (parede) {
    mm.add({
      larga: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      celular: '(max-width: 767px) and (prefers-reduced-motion: no-preference)'
    }, (ctx) => {
      const nCols = ctx.conditions.larga ? 4 : 2;
      const itens = [...parede.querySelector('.parede__lista').children];
      const caixa = document.createElement('div');
      caixa.className = 'parede__colunas';
      caixa.style.setProperty('--cols', nCols);
      const colunas = Array.from({ length: nCols }, () => document.createElement('ul'));
      itens.forEach((li, i) => colunas[i % nCols].appendChild(li.cloneNode(true)));
      colunas.forEach((ul) => {
        [...ul.children].forEach((li) => {
          const copia = li.cloneNode(true);
          copia.setAttribute('aria-hidden', 'true');
          copia.querySelector('button').tabIndex = -1;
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
        return gsap.fromTo(ul, { yPercent: sobe ? 0 : -50 }, { yPercent: sobe ? -50 : 0, ease: 'none', repeat: -1, duration: () => (ul.offsetHeight / 2) / 24 });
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
        tweens.forEach((t) => t.kill());
        parede.classList.remove('parede--anda');
        caixa.remove();
      };
    });
  }

  // imagens sem tamanho fixo e as fontes mudam a altura da página: refaz as medidas quando tudo carregou
  window.addEventListener('load', () => ScrollTrigger.refresh());
  // as fotos com loading="lazy" chegam depois do load: cada uma que chega pede uma nova medida (agrupadas)
  let espera = 0;
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => img.addEventListener('load', () => {
    clearTimeout(espera);
    espera = setTimeout(() => ScrollTrigger.refresh(), 200);
  }));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
