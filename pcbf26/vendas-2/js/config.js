/* =============================================
   CONFIG — pcbf26/vendas-2 (a página de vendas da Pink Friday de 22/10 a 30/11, guardada no ar)
   ============================================= */
const CONFIG = {
  // Checkout da oferta Pink Friday (Guru ou Hotmart). Vazio = os botões levam pra seção da oferta, sem pré-checkout.
  link_checkout: "https://checkout.grupoconceber.com/pay/black-friday-grupo-plataforma-consulta",

  // Pré-checkout (mesmo fluxo da JPE: lead direto no n8n (leads_captacao) e checkout com os dados preenchidos)
  lancamento: "PC-T57-BF",          // tag_form do "Programa Conceber BF" na tabela de mapeamento do n8n
  form: "pcbf26_vendas_2",
  source: "pcbf26_vendas_2",
  sck: "pcbf26_vendas_2",             // só vale pra checkout da Hotmart
  modal: {
    titulo: "Pink Friday Conceber",
    sub: "12x de <strong>R$ 197,90</strong> ou <strong>R$ 1.997,90</strong> à vista",
    botao: "Quero entrar no Programa Conceber",
  },
};
