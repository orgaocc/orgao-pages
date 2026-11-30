/* =============================================
   CONFIG — pcbf26/vendas-nova (Pink Friday 2026, página nova de 30/11, em aprovação)
   Mesmo checkout e mesmo lançamento da /pcbf26/vendas/; só o rastreio da página muda.
   ============================================= */
const CONFIG = {
  // Checkout da oferta Pink Friday (Guru). Vazio = os botões levam pra seção da oferta, sem pré-checkout.
  link_checkout: "https://checkout.grupoconceber.com/pay/black-friday-grupo-plataforma-consulta",

  // Pré-checkout: lead no n8n (leads_captacao) e checkout com os dados preenchidos
  lancamento: "PC-T57-BF",          // tag_form do "Programa Conceber BF" na tabela de mapeamento do n8n
  form: "pcbf26_vendas_nova",
  source: "pcbf26_vendas_nova",
  sck: "pcbf26_vendas_nova",        // só vale pra checkout da Hotmart
  modal: {
    titulo: "Pink Friday Conceber",
    sub: "12x de <strong>R$ 197,90</strong> ou <strong>R$ 1.997,90</strong> à vista",
    botao: "Quero entrar no Programa Conceber",
  },
};
