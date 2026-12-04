/* Movimento de entrada da v4 (Natal). Só a v4 carrega este arquivo, depois do v4-bibliotecas.js.
 *
 * Regras (pedido do Luan, 04/12/2026, no jeito do kit CriativIA):
 * - O conteúdo nasce visível no HTML e no CSS. Quem esconde é este script, e só o que ainda está abaixo da tela
 *   quando ele roda. Sem o script (ou sem o GSAP), nada fica escondido.
 * - O topo não anima: título e formulário ficam usáveis na hora.
 * - prefers-reduced-motion: nada é criado (gsap.matchMedia).
 * - Só transform e opacity. Cada bloco entra uma vez (once), sem voltar a sumir quando a rolagem sobe.
 * - A divisão do SplitText dura só a animação: no fim, revert() devolve o HTML original (leitor de tela e texto
 *   copiado continuam iguais), e aria: 'none' não mexe em aria-label/aria-hidden.
 * - Os elementos se acham por data-mov, nunca por classe.
 *
 * Tipos (data-mov):
 *   linhas        título em serifa: cada linha sobe de dentro de uma máscara
 *   palavras      frase de destaque: as palavras sobem e acendem uma a uma
 *   vela          versículo: as palavras acendem devagar, só na opacidade, como chama de vela
 *   vela-linhas   frase de Maria: as linhas acendem devagar, uma depois da outra
 *   subir         bloco de texto ou cartão: sobe 14 px e aparece
 *   lado          cartão que entra de lado (14 px)
 *   lista         os itens da lista entram um depois do outro, da esquerda
 *   foto          a foto aparece e assenta (escala 1,04 -> 1) dentro da própria moldura
 *   luz           a cena acende: só a opacidade, devagar
 */
(() => {
  const { gsap, ScrollTrigger, SplitText } = window;
  const blocos = [...document.querySelectorAll('[data-mov]')];
  if (!blocos.length || !gsap || !ScrollTrigger || !SplitText) return; // sem bibliotecas: tudo fica como está, visível

  gsap.registerPlugin(ScrollTrigger, SplitText);

  const iniciar = () => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const pendentes = new Map(); // elemento -> função que toca a entrada
      const divisoes = new Set();

      const alvoDe = (el, tipo) => {
        if (tipo === 'foto' || tipo === 'luz') return el.querySelector('img') || el;
        if (tipo === 'lista') return [...el.children];
        return el;
      };

      // o estado escondido é aplicado aqui, pelo script, e só fora da tela
      const esconder = (el, tipo) => {
        const alvo = alvoDe(el, tipo);
        if (tipo === 'subir') gsap.set(alvo, { opacity: 0, y: 14 });
        else if (tipo === 'lado') gsap.set(alvo, { opacity: 0, x: -14 });
        else if (tipo === 'lista') gsap.set(alvo, { opacity: 0, x: -14 });
        else if (tipo === 'foto') gsap.set(alvo, { opacity: 0, scale: 1.04 });
        else if (tipo === 'luz') gsap.set(alvo, { opacity: 0 });
        else gsap.set(alvo, { opacity: 0 }); // textos divididos: o bloco espera inteiro e se divide na hora de entrar
      };

      const dividir = (el, tipo) => {
        const linhas = tipo === 'linhas' || tipo === 'vela-linhas';
        const sp = SplitText.create(el, linhas
          ? { type: 'lines', mask: tipo === 'linhas' ? 'lines' : undefined, aria: 'none' }
          : { type: 'words', aria: 'none' });
        divisoes.add(sp);
        return sp;
      };
      const desfazer = (sp) => { if (divisoes.has(sp)) { sp.revert(); divisoes.delete(sp); } };

      const tocar = (el, tipo) => {
        if (!pendentes.has(el)) return;
        pendentes.delete(el);
        const alvo = alvoDe(el, tipo);
        const limpar = { clearProps: 'transform,opacity' };
        try {
          if (tipo === 'subir' || tipo === 'lado') {
            gsap.to(alvo, { opacity: 1, x: 0, y: 0, duration: 0.9, ease: 'expo.out', overwrite: true, onComplete: () => gsap.set(alvo, limpar) });
          } else if (tipo === 'lista') {
            gsap.to(alvo, { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out', stagger: 0.09, overwrite: true, onComplete: () => gsap.set(alvo, limpar) });
          } else if (tipo === 'foto') {
            gsap.to(alvo, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out', overwrite: true, onComplete: () => gsap.set(alvo, limpar) });
          } else if (tipo === 'luz') {
            gsap.to(alvo, { opacity: 1, duration: 1.8, ease: 'power1.out', overwrite: true, onComplete: () => gsap.set(alvo, { clearProps: 'opacity' }) });
          } else {
            const sp = dividir(el, tipo);
            gsap.set(el, { opacity: 1 });
            const fim = () => { desfazer(sp); gsap.set(el, { clearProps: 'opacity' }); };
            if (tipo === 'linhas') {
              gsap.fromTo(sp.lines, { yPercent: 100 }, { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.1, onComplete: fim });
            } else if (tipo === 'palavras') {
              gsap.fromTo(sp.words, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.045, onComplete: fim });
            } else if (tipo === 'vela') {
              gsap.fromTo(sp.words, { opacity: 0 }, { opacity: 1, duration: 1.4, ease: 'power1.out', stagger: 0.12, onComplete: fim });
            } else if (tipo === 'vela-linhas') {
              gsap.fromTo(sp.lines, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: 'power1.out', stagger: 0.3, onComplete: fim });
            } else {
              fim();
            }
          }
        } catch (e) {
          gsap.set(alvo, { clearProps: 'all' }); gsap.set(el, { clearProps: 'opacity' }); // na dúvida, mostra
        }
      };

      blocos.forEach((el) => {
        const tipo = el.dataset.mov;
        // o que já aparece na tela, nem que seja a pontinha (ou está acima dela, numa página recarregada no meio),
        // fica como está: nada some diante de quem já está vendo
        if (el.getBoundingClientRect().top < innerHeight) return;
        esconder(el, tipo);
        pendentes.set(el, () => tocar(el, tipo));
        ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => tocar(el, tipo) });
      });

      // rede de segurança: rolou rápido, pulou pro rodapé ou o gatilho não disparou? Tudo o que já ficou
      // acima do fim da tela entra na hora.
      const conferir = () => {
        const limite = innerHeight * 0.92;
        for (const [el, tocarEste] of [...pendentes]) if (el.getBoundingClientRect().top < limite) tocarEste();
      };
      ScrollTrigger.addEventListener('scrollEnd', conferir);
      addEventListener('load', conferir);

      // a faixa de cima da página muda de altura quando as imagens lazy carregam: refaz as medidas
      addEventListener('load', () => ScrollTrigger.refresh());

      return () => {
        // a condição deixou de valer (ligaram o movimento reduzido): tudo volta ao HTML original, visível
        ScrollTrigger.removeEventListener('scrollEnd', conferir);
        divisoes.forEach((sp) => sp.revert());
        divisoes.clear();
        blocos.forEach((el) => { gsap.set(alvoDe(el, el.dataset.mov), { clearProps: 'transform,opacity' }); gsap.set(el, { clearProps: 'opacity' }); });
        pendentes.clear();
      };
    });
  };

  // a divisão em linhas precisa da fonte certa; as entradas abaixo da dobra não têm pressa
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(iniciar); else iniciar();
})();
