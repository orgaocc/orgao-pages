// Movimento da página da Pink Friday: entradas ao rolar, linha do tempo, faixa e parede que só rodam na tela,
// e a barra de compra fixa no celular depois do topo. Sem biblioteca.
(function () {
  document.body.classList.remove('sem-js');
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var temIO = 'IntersectionObserver' in window;

  var entra = [].slice.call(document.querySelectorAll('[data-entra], [data-linha]'));
  if (!temIO || reduz) {
    entra.forEach(function (e) { e.classList.add('vis'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    entra.forEach(function (e) { io.observe(e); });
    // rede de segurança: o que já está na tela aparece mesmo se o observador falhar
    setTimeout(function () { entra.forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('vis'); }); }, 1200);
  }

  // faixa e colunas da parede só rodam quando estão na tela
  if (temIO && !reduz) {
    var roda = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('rodando', e.isIntersecting); }); });
    document.querySelectorAll('.faixa, [data-roda]').forEach(function (e) { roda.observe(e); });
  }

  // barra de compra fixa: aparece depois do topo e some na oferta (onde o botão já está na tela)
  var fixa = document.getElementById('fixa'), topo = document.getElementById('topo'), oferta = document.getElementById('oferta');
  if (fixa && topo && temIO) {
    var passouTopo = false, naOferta = false;
    var atualiza = function () { var ver = passouTopo && !naOferta; fixa.classList.toggle('ver', ver); fixa.setAttribute('aria-hidden', ver ? 'false' : 'true'); fixa.querySelector('a').tabIndex = ver ? 0 : -1; };
    new IntersectionObserver(function (es) { passouTopo = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; atualiza(); }).observe(topo);
    if (oferta) new IntersectionObserver(function (es) { naOferta = es[0].isIntersecting; atualiza(); }, { rootMargin: '-20% 0px -20% 0px' }).observe(oferta);
  }
})();
