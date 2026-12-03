// Worker do p.grupoconceber.com (jpe-cd). As páginas continuam sendo arquivos estáticos;
// este script só atende /dash/* (run_worker_first no wrangler.toml).
//
// /dash/webinario: dash da conversão das 3 páginas do webinar do Detox (pedido da Elisa, 02/12/2026).
// A conta, a senha e a chave do onePixel ficam no servidor do Luan (luansantos.com.br/orgao/conversao-webinar,
// repo privado); aqui só se repassa o pedido. Nada de chave, senha ou dado neste repositório, que é público.

const DASH = {
  "/dash/webinario": "https://luansantos.com.br/orgao/conversao-webinar",
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const caminho = url.pathname.replace(/\/+$/, "");
    const destino = DASH[caminho];
    if (!destino) return env.ASSETS.fetch(req);
    if (req.method !== "GET" && req.method !== "POST") return new Response("Método não aceito", { status: 405 });

    const cabecalhos = new Headers({ "x-caminho-publico": caminho });
    for (const nome of ["cookie", "content-type", "user-agent", "accept", "accept-language"]) {
      const v = req.headers.get(nome);
      if (v) cabecalhos.set(nome, v);
    }
    const resposta = await fetch(destino, {
      method: req.method,
      headers: cabecalhos,
      body: req.method === "POST" ? await req.arrayBuffer() : undefined,
      redirect: "manual",
    });
    const saida = new Response(resposta.body, resposta);
    saida.headers.set("X-Robots-Tag", "noindex, nofollow");
    saida.headers.set("Cache-Control", "no-store");
    return saida;
  },
};
