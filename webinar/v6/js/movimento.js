/* Movimento da v6 (GSAP 3.15.0, ScrollTrigger e SplitText, arquivos locais nesta pasta).
   - Ao abrir: selos, H1 por palavras dentro de máscara (linha a linha), subtítulo, formulário, foto e selos da foto, em ~1,2 s.
   - Ao rolar: cada [data-mov] entra uma vez, em cascata, na ordem em que se lê. Tipos: titulo, sobe, cartao, foto, print, polaroide.
   O que esconde é só a classe "mexe" no <html> (posta no <head>, nunca com movimento reduzido). Tirou a classe, aparece tudo.
   Três redes: o <head> tira a classe se este arquivo não começar em 3 s; qualquer erro aqui tira a classe; e o que estiver na tela
   sem ter entrado depois de 1,2 s entra sozinho. Quem termina ganha "foi" e perde todo estilo posto aqui.
   O título só fica dividido enquanto anima (menos de 1,5 s) e volta ao HTML original: a quebra de linha é sempre a do navegador. */
(function () {
  var raiz = document.documentElement;
  if (!raiz.classList.contains('mexe')) return;
  function mostrarTudo() { raiz.classList.remove('mexe'); }

  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
  if (!gsap || !ScrollTrigger || !SplitText) return mostrarTudo();

  var SUAVE = 'power3.out';
  var andando = new Map();   /* elemento -> função que termina na hora */

  function limpar(el) {
    ['opacity', 'transform', 'translate', 'rotate', 'scale', 'will-change', 'visibility'].forEach(function (p) { el.style.removeProperty(p); });
    if (!el.getAttribute('style')) el.removeAttribute('style');
  }
  function terminou(el, partes) {
    if (!andando.has(el)) return;
    andando.delete(el);
    [el].concat(partes || []).forEach(function (p) { gsap.killTweensOf(p); limpar(p); });
    el.classList.add('foi');
  }
  /* toca uma timeline e garante o fim limpo */
  function tocar(el, partes, monta, espera) {
    if (el.classList.contains('foi') || andando.has(el)) return;
    var tl = gsap.timeline({ delay: espera || 0, defaults: { ease: SUAVE, duration: 0.8 }, onComplete: function () { fim(); } });
    function fim() { tl.kill(); terminou(el, partes); }
    andando.set(el, fim);
    monta(tl);
  }

  /* título: palavras sobem de dentro da máscara, linha a linha; o trecho em <em> chega por último */
  function titulo(el, espera) {
    if (el.classList.contains('foi') || andando.has(el)) return;
    var alvo = el.querySelector('[data-texto]') || el;
    var altura = el.offsetHeight;
    var partes = SplitText.create(alvo, { type: 'words', mask: 'words', wordsClass: 'pal', aria: alvo === el ? 'auto' : 'hidden' });
    if (alvo !== el) el.setAttribute('aria-label', alvo.textContent.trim());
    function desfaz() { partes.revert(); if (alvo !== el) { el.removeAttribute('aria-label'); alvo.removeAttribute('aria-hidden'); } }
    /* a divisão mudou a quebra? então sobe inteiro, sem dividir */
    if (Math.abs(el.offsetHeight - altura) > 1) { desfaz(); return sobe(el, espera); }

    var topo = null, linha = -1, atraso = [], ultimo = 0, daEnfase = [];
    partes.words.forEach(function (p, i) {
      var t = p.parentNode.getBoundingClientRect().top;
      if (topo === null || Math.abs(t - topo) > 8) { linha++; topo = t; }
      daEnfase[i] = !!p.closest('em');
      atraso[i] = linha * 0.09 + i * 0.015;
      if (!daEnfase[i]) ultimo = Math.max(ultimo, atraso[i]);
    });
    var k = 0;
    partes.words.forEach(function (p, i) { if (daEnfase[i]) atraso[i] = ultimo + 0.12 + 0.04 * k++; });

    var tl = gsap.timeline({ delay: espera || 0, onComplete: function () { fim(); } });
    function fim() { tl.kill(); if (!andando.has(el)) return; desfaz(); terminou(el); }
    andando.set(el, fim);
    gsap.set(partes.words, { yPercent: 135 });
    gsap.set(el, { opacity: 1 });
    partes.words.forEach(function (p, i) { tl.to(p, { yPercent: 0, duration: 0.75, ease: SUAVE }, atraso[i]); });
  }

  function sobe(el, espera) {
    tocar(el, [], function (tl) { tl.fromTo(el, { opacity: 0, y: 28 }, { opacity: 1, y: 0 }); }, espera);
  }
  /* cartão: a caixa sobe e os textos de dentro chegam logo depois */
  function cartao(el, espera) {
    var textos = [].slice.call(el.querySelectorAll('h3, p, small'));
    tocar(el, textos, function (tl) {
      tl.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0 }, 0)
        .fromTo(textos, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }, 0.22);
    }, espera);
  }
  function foto(el, espera) {
    var img = el.querySelector('img');
    tocar(el, [img], function (tl) {
      tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
        .fromTo(img, { scale: 1.05 }, { scale: 1, duration: 0.9 }, 0);
    }, espera);
  }
  function print(el, espera) {
    tocar(el, [], function (tl) { tl.fromTo(el, { opacity: 0, y: 40, scale: 0.97 }, { opacity: 1, y: 0, scale: 1 }); }, espera);
  }
  /* polaroide: parte de um giro maior e assenta no ângulo que o CSS manda */
  function polaroide(el, espera) {
    tocar(el, [], function (tl) {
      var y = +gsap.getProperty(el, 'y'), giro = +gsap.getProperty(el, 'rotation');
      tl.fromTo(el, { opacity: 0, y: y + 48, rotation: giro + (giro > 0 ? 9 : -9) }, { opacity: 1, y: y, rotation: giro, duration: 0.9 });
    }, espera);
  }
  var tipos = { titulo: titulo, sobe: sobe, cartao: cartao, foto: foto, print: print, polaroide: polaroide };

  function entrar(lote) {
    var ordem = lote.filter(function (el) { return !el.classList.contains('foi') && !andando.has(el); }).map(function (el) {
      var r = el.getBoundingClientRect();
      return { el: el, k: Math.round(r.top / 40) * 10000 + r.left, passou: r.bottom < 0 };
    }).filter(function (o) {
      /* rolagem rápida: o que já ficou acima da tela aparece direto e não segura a fila de quem está na tela */
      if (o.passou) o.el.classList.add('foi');
      return !o.passou;
    }).sort(function (a, b) { return a.k - b.k; });
    ordem.forEach(function (o, i) { tipos[o.el.getAttribute('data-mov')](o.el, Math.min(i * 0.09, 0.6)); });
  }

  /* primeira tela */
  function abrir() {
    var q = function (n) { return document.querySelector('[data-abre="' + n + '"]'); };
    foto(q('foto'), 0);
    sobe(q('selos'), 0);
    titulo(q('titulo'), 0.05);
    sobe(q('texto'), 0.3);
    sobe(q('ficha'), 0.38);
    document.querySelectorAll('[data-abre="legenda"]').forEach(function (el, i) { sobe(el, 0.46 + i * 0.08); });
  }

  function comecar() {
    try {
      window.movimentoComecou = true;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      abrir();

      var itens = [].slice.call(document.querySelectorAll('[data-mov]'));
      ScrollTrigger.batch(itens, { start: 'top 90%', once: true, interval: 0.06, onEnter: entrar });

      /* rede: está na tela e não entrou? entra */
      if ('IntersectionObserver' in window) {
        var vigia = new IntersectionObserver(function (vistos) {
          vistos.forEach(function (v) {
            if (!v.isIntersecting) return;
            vigia.unobserve(v.target);
            setTimeout(function () { entrar([v.target]); }, 1200);
          });
        });
        itens.forEach(function (el) { vigia.observe(el); });
      }

      /* mudou a largura no meio de uma entrada: termina na hora, e o navegador quebra as linhas de novo */
      var largura = innerWidth;
      addEventListener('resize', function () {
        if (innerWidth === largura) return;
        largura = innerWidth;
        Array.from(andando.values()).forEach(function (fim) { fim(); });
      });
      addEventListener('beforeprint', mostrarTudo);
      var reduz = matchMedia('(prefers-reduced-motion: reduce)');
      if (reduz.addEventListener) reduz.addEventListener('change', function () { if (reduz.matches) { Array.from(andando.values()).forEach(function (fim) { fim(); }); mostrarTudo(); } });
    } catch (erro) {
      mostrarTudo();
      throw erro;
    }
  }

  /* a divisão só acontece com a fonte certa na tela; se ela demorar, começa assim mesmo */
  var pronto = false;
  function vai() { if (pronto) return; pronto = true; comecar(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(vai);
  setTimeout(vai, 900);
})();
