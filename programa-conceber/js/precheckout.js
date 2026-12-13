/* =============================================
   PRÉ-CHECKOUT — Programa Conceber v2 (13/12/2026)
   Cópia da página de orgao-pages/ddt/shared/precheckout.js (o mesmo da /pc-lps/), autocontida pra funcionar também na
   prévia local. O fluxo é o mesmo:
   1. o botão de compra ([data-checkout]) abre o modal (nome, e-mail, WhatsApp);
   2. o lead vai pro n8n (webhook leads_captacao, form-urlencoded, os mesmos campos) com utm_page e precheckout;
   3. redireciona pro checkout da Guru com name, email, phone_number e phone_local_code, mais a decoração do onePixel.
   Diferenças da cópia:
   - quem define window.CONFIG é o js/pagina-programa-v2.js, que carrega antes (defer, na ordem): link_checkout já vem
     resolvido pro estado da oferta e com as UTMs da regra da página; sem link_checkout (estado grupo ou espera), este
     script não faz nada e o botão segue sendo um link comum;
   - o parâmetro "estado" (que só força o estado da oferta na página) nunca vai pro checkout;
   - o visual segue a página: tamanhos no grid de 8 e tudo pelas variáveis --pc-* (definidas no <style> da página);
   - o foco volta pro botão que abriu o modal (no Safari o clique não dá foco ao link, então activeElement não serve);
   - o Esc que já foi tratado pela lista de países do telefone.js não fecha o modal junto.
   O seletor de país (/shared/telefone.js) só existe em p.grupoconceber.com: lá o js/pagina-programa-v2.js carrega;
   fora dele fica a máscara simples daqui.
   ============================================= */
(function () {
  var N8N_LEADS = 'https://n8n.orgao.cc/webhook/leads_captacao';

  var cfg = typeof CONFIG !== 'undefined' ? CONFIG : {};
  var link = cfg.link_checkout || '';
  if (!link) return;

  var params = new URLSearchParams(window.location.search);
  // lido na hora: o VK Metrics acrescenta o xcod à URL depois que este script roda
  function utm(nome, padrao) { return new URLSearchParams(window.location.search).get(nome) || padrao; }

  /* ---------- estilo do modal ----------
     Só visual, tudo pelas variáveis --pc-* da página (sem elas, um padrão neutro). Fontes 14/16/24 e espaços de 8. */
  var css = '' +
    '.pc-modal{position:fixed;inset:0;z-index:100;background:var(--pc-veu,rgba(0,0,0,.6));display:none;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}' +
    '.pc-modal.open{display:flex}' +
    '.pc-box{background:var(--pc-fundo,#fff);border-radius:var(--pc-raio,24px);width:100%;max-width:448px;position:relative;max-height:calc(100dvh - 32px);overflow-y:auto;overscroll-behavior:contain;box-shadow:var(--pc-sombra,0 24px 48px rgba(0,0,0,.3));font-family:var(--pc-fonte,system-ui,sans-serif);color:var(--pc-texto,#1b1a1a)}' +
    '.pc-fechar{position:absolute;top:16px;right:16px;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:var(--pc-fechar-fundo,#eee);color:var(--pc-fechar-cor,#333);display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.pc-fechar:focus-visible{outline:2px solid var(--pc-destaque,#333);outline-offset:2px}' +
    '.pc-fechar svg{width:16px;height:16px}' +
    '.pc-inner{padding:48px 40px 32px}' +
    '.pc-titulo{font-family:var(--pc-fonte-titulo,inherit);font-size:24px;line-height:32px;font-weight:var(--pc-titulo-peso,700);letter-spacing:var(--pc-titulo-espaco,normal);text-align:center;color:var(--pc-titulo-cor,var(--pc-texto,#1b1a1a));margin:0 0 8px;padding:0 32px}' +
    '.pc-sub{text-align:center;font-size:16px;line-height:24px;color:var(--pc-texto-2,#555);margin:0 0 24px}' +
    '.pc-sub strong{color:var(--pc-destaque,#333);font-weight:700}' +
    '#formClaude{margin-top:24px}' +
    '.pc-campo{margin-bottom:16px}' +
    '.pc-campo label{display:block;font-size:14px;line-height:16px;font-weight:600;color:var(--pc-texto-2,#555);margin-bottom:8px}' +
    '.pc-campo input{display:block;width:100%;box-sizing:border-box;min-height:56px;margin:0;padding:0 16px;border:1px solid var(--pc-borda,#ddd);border-radius:var(--pc-raio-campo,16px);font:inherit;font-size:16px;line-height:24px;color:var(--pc-texto,#1b1a1a);background:var(--pc-campo-fundo,#fff);-webkit-appearance:none;appearance:none}' +
    '.pc-campo input::placeholder{color:var(--pc-texto-2,#555);opacity:.7}' +
    '.pc-campo input:focus{outline:0;border-color:var(--pc-destaque,#333);box-shadow:0 0 0 3px var(--pc-foco,rgba(0,0,0,.12))}' +
    '.pc-campo input[aria-invalid=true]{border-color:#c62828}' +
    '.pc-btn{display:flex;align-items:center;justify-content:center;width:100%;margin-top:24px;border:0;cursor:pointer;background:var(--pc-btn-fundo,#333);color:var(--pc-btn-cor,#fff);font-family:var(--pc-fonte,inherit);font-size:16px;line-height:24px;font-weight:var(--pc-btn-peso,600);letter-spacing:var(--pc-btn-espaco,normal);border-radius:var(--pc-raio-btn,999px);padding:16px 32px;min-height:56px;box-shadow:var(--pc-btn-sombra,none);transition:background-color .2s ease,transform .2s ease,box-shadow .2s ease}' +
    '.pc-btn:hover{background:var(--pc-btn-fundo-hover,var(--pc-btn-fundo,#333));transform:translateY(-2px);box-shadow:var(--pc-btn-sombra-hover,var(--pc-btn-sombra,none))}' +
    '.pc-btn:active{transform:translateY(0)}' +
    '.pc-btn:focus-visible{outline:3px solid var(--pc-btn-foco,var(--pc-destaque,#333));outline-offset:4px}' +
    '.pc-btn:disabled{opacity:.7;cursor:wait;transform:none}' +
    '.pc-seguro{display:flex;align-items:flex-start;justify-content:center;gap:8px;text-align:left;font-size:14px;line-height:20px;margin:16px 0 0;color:var(--pc-texto-2,#555)}' +
    '.pc-seguro svg{width:16px;height:16px;flex:none;margin-top:2px}' +
    '@media (max-width:767px){.pc-inner{padding:48px 24px 24px}.pc-titulo{font-size:22px;padding:0 40px}}' +
    '@media (prefers-reduced-motion:reduce){.pc-btn{transition:none}.pc-btn:hover{transform:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- modal ---------- */
  var m = cfg.modal || {};
  var wrap = document.createElement('div');
  wrap.innerHTML =
    '<div id="modal" class="pc-modal" role="dialog" aria-modal="true" aria-labelledby="pc-titulo">' +
      '<div class="pc-box">' +
        '<button type="button" class="pc-fechar" id="modal-close" aria-label="Fechar">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
        '</button>' +
        '<div class="pc-inner">' +
          '<h3 class="pc-titulo" id="pc-titulo"></h3>' +
          '<p class="pc-sub" id="pc-sub"></p>' +
          '<form id="formClaude" class="p-ia-checkout" novalidate>' +
            '<div class="pc-campo"><label for="f-nome">Seu nome</label><input id="f-nome" name="nome" type="text" placeholder="Como você se chama?" autocomplete="name" required></div>' +
            '<div class="pc-campo"><label for="f-email">E-mail</label><input id="f-email" name="email" type="email" placeholder="seu@email.com" autocomplete="email" required></div>' +
            '<div class="pc-campo"><label for="f-tel">WhatsApp</label><input id="f-tel" name="tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000" autocomplete="tel" required></div>' +
            '<button id="form-btn" type="submit" class="pc-btn"></button>' +
            '<p class="pc-seguro"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg><span id="pc-aviso">Ambiente seguro · Seus dados são protegidos</span></p>' +
          '</form>' +
        '</div>' +
      '</div>' +
    '</div>';
  var modal = wrap.firstChild;
  document.body.appendChild(modal);
  modal.querySelector('#pc-titulo').textContent = m.titulo || '';
  modal.querySelector('#pc-sub').innerHTML = m.sub || '';
  var btn = modal.querySelector('#form-btn');
  btn.textContent = m.botao || 'Continuar';
  if (m.aviso) modal.querySelector('#pc-aviso').textContent = m.aviso;
  if (!m.sub) modal.querySelector('#pc-sub').style.display = 'none';

  var fNome = modal.querySelector('#f-nome'), fEmail = modal.querySelector('#f-email'), fTel = modal.querySelector('#f-tel');

  /* pré-preenche com o que vier na URL (ex.: redirecionamento pós-compra pro upsell) */
  fNome.value = params.get('name') || params.get('nome') || '';
  fEmail.value = params.get('email') || '';
  var telUrl = (params.get('phone') || params.get('phonenumber') || params.get('phone_number') || params.get('whatsapp') || '').trim();
  if (telUrl && window.TelPais) TelPais.preencher(fTel, telUrl.charAt(0) === '+' ? telUrl : telUrl.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''));
  else if (telUrl) fTel.value = mascara(telUrl.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''));

  var ultimoFoco = null;
  function abrir(e) {
    e.preventDefault();
    // o próprio botão clicado (no Safari o clique não dá foco ao link)
    ultimoFoco = e.currentTarget || document.activeElement;
    modal.classList.add('open'); document.body.style.overflow = 'hidden';
    setTimeout(function () { (fNome.value ? (fEmail.value ? fTel : fEmail) : fNome).focus(); }, 30);
  }
  function fechar() {
    modal.classList.remove('open'); document.body.style.overflow = '';
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }
  document.querySelectorAll('[data-checkout]').forEach(function (a) { a.addEventListener('click', abrir); });
  modal.addEventListener('click', function (e) { if (e.target === modal) fechar(); });
  modal.querySelector('#modal-close').addEventListener('click', fechar);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !e.defaultPrevented && modal.classList.contains('open')) fechar();
  });

  /* ---------- máscara do telefone (igual à JPE) ---------- */
  function mascara(v) {
    var d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? '(' + d : '';
    if (d.length <= 7) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  /* com o seletor de país (/shared/telefone.js) a máscara é dele: número de fora não pode virar (00) 00000-0000 */
  fTel.addEventListener('input', function () { if (!this.dataset.telPais) this.value = mascara(this.value); });

  function pad(n) { return String(n).padStart(2, '0'); }
  function dataEnvio() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* ---------- link do checkout com os dados ----------
     As UTMs já vêm resolvidas no link_checkout (regra no js/pagina-programa-v2.js). Aqui entram os dados da pessoa e o
     resto da URL da página (fbclid, xcod...) sem sobrescrever o que o link já tem; "estado" nunca vai. */
  function urlCheckout(nome, email, digitos) {
    // digitos = DDD + número brasileiro, ou '' quando o número é de fora (aí a pessoa digita no checkout, que é brasileiro por padrão)
    var url = new URL(link);
    var q = url.searchParams;
    if (/hotmart\.com$/.test(url.hostname)) {
      if (!q.has('checkoutMode')) q.set('checkoutMode', '10');
      q.set('name', nome); q.set('email', email); if (digitos) q.set('phonenumber', digitos);
    } else {
      // Guru: name, email, phone_number e phone_local_code (conferido pelo Luan no código do checkout da Guru)
      q.set('name', nome); q.set('email', email);
      if (digitos) { q.set('phone_number', digitos); q.set('phone_local_code', '55'); }
    }
    // repassa o rastreio da página (utm_*, fbclid, xcod...) sem sobrescrever o que já está no link.
    // Lido na hora do envio: o xcod do VK Metrics entra na URL depois que este script roda.
    new URLSearchParams(window.location.search).forEach(function (valor, chave) {
      if (['estado', 'name', 'nome', 'email', 'phone', 'phonenumber', 'phone_number', 'phone_local_code', 'whatsapp'].indexOf(chave) !== -1) return;
      if (!q.has(chave)) q.set(chave, valor);
    });
    var destino = url.toString();
    // VK Metrics: a mesma decoração que ele aplica nos links <a> (xcod + sck com a origem do anúncio)
    try {
      var vk = window.vkPixelSales && window.vkPixelSales.generateDecoratedUrl;
      if (typeof vk === 'function') destino = vk(destino) || destino;
    } catch (_) {}
    // onePixel: depois do VK, para não ter o id apagado
    try {
      if (window.px && typeof px.decorate === 'function') destino = px.decorate(destino) || destino;
    } catch (_) {}
    return destino;
  }

  modal.querySelector('#formClaude').addEventListener('submit', function (e) {
    e.preventDefault();
    if (btn.disabled) return;
    var nome = fNome.value.trim(), email = fEmail.value.trim(), digitos = fTel.value.replace(/\D/g, '');
    var tp = window.TelPais;
    var numero = tp ? tp.numero(fTel) : (digitos.length >= 10 ? '+55' + digitos : '');
    var brasil = tp ? tp.brasil(fTel) : true;
    if (tp) digitos = tp.nacional(fTel);
    fNome.setAttribute('aria-invalid', String(!nome));
    fEmail.setAttribute('aria-invalid', String(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)));
    fTel.setAttribute('aria-invalid', String(!numero));
    if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !numero) {
      // leva o foco pro primeiro campo com problema
      var errado = !nome ? fNome : (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? fEmail : fTel);
      errado.focus();
      return;
    }

    btn.disabled = true; btn.textContent = 'ENVIANDO...';
    var corpo = {
      nome: nome, email: email, whatsapp: numero,
      utm_campaign: utm('utm_campaign', cfg.utm_campaign || ''), utm_source: utm('utm_source', 'direto_site'),
      utm_medium: utm('utm_medium', 'direto_site'), utm_content: utm('utm_content', 'direto_site'),
      utm_term: utm('utm_term', 'direto_site'), utm_id: utm('utm_id', ''),
      utm_page: window.location.pathname, lancamento: cfg.lancamento || '',
      form: cfg.form || '', source: cfg.source || '', precheckout: 'true', submission_date: dataEnvio(), headline_test: 'Head0',
    };
    var destino = urlCheckout(nome, email, brasil ? digitos : '');
    var foi = false;
    function ir() { if (!foi) { foi = true; window.location.href = destino; } }
    // não segura a compradora: no máximo 2,5 s esperando o registro do lead
    setTimeout(ir, 2500);
    // lead em form-urlencoded, mesmo formato que o leads_captacao já recebe; no-cors porque a resposta não é lida
    fetch(N8N_LEADS, { method: 'POST', mode: 'no-cors', keepalive: true, body: new URLSearchParams(corpo) })
      .catch(function () {}).then(ir);
  });
})();
