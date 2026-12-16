---
title: Mapa das páginas — Órgão Pages
tags: [orgao, pages, inventario]
updated: 2026-10-21
---

# Mapa das páginas

[Índice](../00-Indice.md) · [Estrutura e integrações](Estrutura-e-Integracoes.md)

Inventário extraído de todos os arquivos HTML na revisão base `e486a51123655e35ac5fa14b9055a1605e0779c6` em 2026-10-21: **13 entradas HTML**, sendo **10 variantes JPE**, relatório, tech e fallback. Depois disso, entraram `/pcbf26/vendas/` e `/pcbf26/upsell/` (Pink Friday 2026). Não é uma verificação de disponibilidade em produção.

| Rota no código | Arquivo | Título HTML | Observação |
| --- | --- | --- | --- |
| `/404.html` | [404.html](../../404.html) | Redirecionando… | Fallback redireciona para `/jpe/cc-v7b/` |
| `/jpe/cc-v1/` | [jpe/cc-v1/index.html](../../jpe/cc-v1/index.html) | Jejum e Oração para Engravidar — Protocolo Médico | Versão de campanha presente no Git |
| `/jpe/cc-v10/` | [jpe/cc-v10/index.html](../../jpe/cc-v10/index.html) | Jejum para Engravidar — Dra. Talita Melo | 7 dias online e ao vivo | Versão de campanha presente no Git |
| `/jpe/cc-v11/` | [jpe/cc-v11/index.html](../../jpe/cc-v11/index.html) | Jejum para Engravidar — Detox de 7 dias com Dra. Talita Melo | Versão de campanha presente no Git |
| `/jpe/cc-v2/` | [jpe/cc-v2/index.html](../../jpe/cc-v2/index.html) | Jejum e Oração para Engravidar — Protocolo Médico | Versão de campanha presente no Git |
| `/jpe/cc-v2b/` | [jpe/cc-v2b/index.html](../../jpe/cc-v2b/index.html) | Jejum e Oração para Engravidar - Grupo Conceber | Versão de campanha presente no Git |
| `/jpe/cc-v3/` | [jpe/cc-v3/index.html](../../jpe/cc-v3/index.html) | Jejum e Oração para Engravidar - Grupo Conceber | Versão de campanha presente no Git |
| `/jpe/cc-v7/` | [jpe/cc-v7/index.html](../../jpe/cc-v7/index.html) | Jejum para Engravidar — Detox Metabólico - Grupo Conceber | Versão de campanha presente no Git |
| `/jpe/cc-v7-bkp1/` | [jpe/cc-v7-bkp1/index.html](../../jpe/cc-v7-bkp1/index.html) | Jejum para Engravidar — Detox Metabólico - Grupo Conceber | Cópia histórica; `_redirects` aponta esta rota para `/jpe/cc-v7/` |
| `/jpe/cc-v7b/` | [jpe/cc-v7b/index.html](../../jpe/cc-v7b/index.html) | Jejum para Engravidar — Detox Metabólico - Grupo Conceber | Destino de `/` e do fallback, conforme configuração |
| `/jpe/cc-v9/` | [jpe/cc-v9/index.html](../../jpe/cc-v9/index.html) | Jejum e Oração para Engravidar - Grupo Conceber | Versão de campanha presente no Git |
| `/pcbf26/vendas/` | [pcbf26/vendas/index.html](../../pcbf26/vendas/index.html) | Pink Friday Conceber · Programa Conceber com 50% de desconto | Página de vendas oficial da Pink Friday desde 30/11/2026 (design system do Programa Conceber). Checkout em `js/config.js`, rastreio `pcbf26_vendas`, onePixel no head, pré-checkout do `shared/precheckout.js`. Presente: Imersão Receitas para Engravidar até 23h59. `/pcbf26/vendas-nova/` redireciona pra cá |
| `/pcbf26/vendas-2/` | [pcbf26/vendas-2/index.html](../../pcbf26/vendas-2/index.html) | Pink Friday Conceber — O Programa Conceber pelo menor investimento do ano | A página de vendas oficial de 22/10 a 30/11/2026, guardada no ar, `noindex`, rastreio `pcbf26_vendas_2` |
| `/pcbf26/upsell/` | [pcbf26/upsell/index.html](../../pcbf26/upsell/index.html) | Parabéns! Sua inscrição no Programa Conceber foi realizada | Upsell pós-compra oficial desde 30/11/2026 (design system do Programa Conceber), `noindex`, 1 clique da Guru com os dados da URL (mesmo script de antes). Rastreio `pcbf26_upsell` |
| `/pcbf26/upsell-2/` | [pcbf26/upsell-2/index.html](../../pcbf26/upsell-2/index.html) | Parabéns! Sua inscrição no Programa Conceber foi realizada | O upsell oficial de 22/10 a 30/11/2026, guardado no ar, `noindex`, rastreio `pcbf26_upsell_2` |
| `/pcbf26/quiz/` | [pcbf26/quiz/index.html](../../pcbf26/quiz/index.html) | Seu plano para Conceber · Anamnese online com a Dra. Talita Melo | Quiz de anamnese da Black (2026-11-19, briefing da Bruna): 15 perguntas, uma por tela, + nome, e-mail e WhatsApp no fim. `noindex`. Perguntas em `js/perguntas.js` (os valores alimentam a regra dos pilares no n8n), webhooks em `js/config.js`. Fluxo n8n `[PC] [BF26] Quiz Anamnese` |
| `/pcbf26/carta/` | [pcbf26/carta/index.html](../../pcbf26/carta/index.html) | O seu plano para Conceber · Dra. Talita Melo | Carta gerada para cada mulher (`?id=<sid>`), texto fixo do briefing com as lacunas preenchidas pela IA, checkout da Black em `js/config.js` (sem trailer desde 23/11/2026: a Talita não gravou). `noindex`, sem e-mail nem telefone na resposta do n8n |
| `/pcbf26/vendas-antiga/` | [pcbf26/vendas-antiga/index.html](../../pcbf26/vendas-antiga/index.html) | Pink Friday Conceber — O Programa Conceber pelo menor investimento do ano | Layout antigo (21 a 22/10), guardado no ar, `noindex`, rastreio `pcbf26_vendas_antiga` |
| `/pcbf26/upsell-antiga/` | [pcbf26/upsell-antiga/index.html](../../pcbf26/upsell-antiga/index.html) | Parabéns! Sua inscrição no Programa Conceber foi realizada | Layout antigo do upsell, guardado no ar, `noindex`, rastreio `pcbf26_upsell_antiga` |
| `/programa-conceber/` | [programa-conceber/index.html](../../programa-conceber/index.html) | Programa Conceber | **Página de vendas nova do Programa Conceber (2026-12-13)**, oferta do Detox de dezembro, `noindex,nofollow` e cabeçalho iguais aos da `/pc-lps/` (que não muda). Oferta por data no horário de Brasília (`js/pagina-programa-v2.js`): antes de seg 14/12 07:45 lista de espera; até ter 15/12 07:45 12x R$ 279,90 / R$ 2.797,90 com `conceber.link/detox-inscricao-1`; depois 12x R$ 299,90 / R$ 2.997,90 com `detox-inscricao-2`; `?estado=2797\|2997\|espera` força. Botão de compra é link direto (sem pré-checkout). onePixel da `/pc-lps/` só em p.grupoconceber.com. Pasta gerada pelo `montar.mjs producao` (fonte fora deste repositório): não editar à mão |
| `/webinar/` | [webinar/index.html](../../webinar/index.html) | Webinar gratuito — Programa Conceber | **Esqueleto (2026-11-12)**, `noindex`, copy e imagens a preencher. Inscrição no webinar evergreen com horários de 15 em 15 min (molde: webinar.isalatuf.com.br). Formulário posta no `webhook_url` do `js/config.js` (vazio = simula); explicação em [webinar/README.md](../../webinar/README.md) |
| `/termometro/` | [termometro/index.html](../../termometro/index.html) | Termômetro da Intoxicação \| Detox da Tentante | Presente do webinar da Imersão Detox para Engravidar (link no chat do EverWebinar aos 1:09:35). Conteúdo e visual da Elisa (2026-11-22): 12 perguntas, nome e WhatsApp, resultado em 3 faixas e a oferta do Detox (`sck` termometro_leve/_moderada/_alta). `noindex`. Config em `js/config.js`, perguntas e textos em `js/termometro.js`, prévia com `#previa-leve/-moderada/-alta`. Fluxo n8n `[PC] [WEBINAR] Termômetro (página → Unnichat)` |
| `/webinar/v4/` | [webinar/v4/index.html](../../webinar/v4/index.html) | Imersão Detox para Engravidar · Natal | **Em aprovação (2026-12-04)**, `noindex`. Versão de Natal da inscrição da imersão (copy própria, aprovada pelo Luan pra subir). Arquivo à parte, com `css/v4.css` e o movimento em `js/v4-bibliotecas.js` + `js/v4-movimento.js`; não sai do `montar-versoes.mjs`. Mesmo formulário, `app.js` e `config.js` das v1 a v3 (`form`/`source` `webinar_v4`). **No rotador `r.grupoconceber.com/webinar-detox/` desde 2026-12-04 20h19, 50% com a v2** (v1 e v3 desligadas na OrgãoDash); ainda fora da tela da dash de conversão |
| `/webinar/v5/` | [webinar/v5/index.html](../../webinar/v5/index.html) | Imersão gratuita com a Dra. Talita Melo | **No ar (2026-12-16)**, `noindex`, aprovada pela Elisa. Inscrição da imersão na marca nova do Grupo Conceber: copy da v2, design da direção v5. Pasta própria (`v5/css`, `v5/js`, `v5/img`, `v5/fontes`); usa o `config.js` compartilhado (`form`/`source` `webinar_v5`) e um `v5/js/app.js` próprio (o da v2 com a trava `window.PRODUCAO`: envia e carrega o onePixel só em `p.grupoconceber.com`). Fonte de trabalho fora do repositório, em `orgao-cc/webinar-conceber/v5/`. No rotador `r.grupoconceber.com/webinar-detox/` desde 2026-12-16 (v2, v4 e v5); ainda fora da dash de conversão |
| `/webinar/obrigado/` | [webinar/obrigado/index.html](../../webinar/obrigado/index.html) | Falta um passo. Não pule! | Confirmação pelo WhatsApp: lê o ingresso `WPJ-` do `localStorage`, abre o `wa.me` com a mensagem pronta e redireciona em 15 s. `noindex` |
| `/webinar/sala/` | [webinar/sala/index.html](../../webinar/sala/index.html) | Sala do webinar — Programa Conceber | **Demonstração (2026-11-12)** de sala evergreen sem WebinarJam: contagem, vídeo sincronizado com a hora da sessão, oferta no minuto marcado, pergunta pelo WhatsApp, presença. `?demo=antes|aovivo|oferta|fim`. `noindex` |
| `/criativos/webinario-natal/` | [criativos/webinario-natal/index.html](../../criativos/webinario-natal/index.html) | Criativos de Natal · Imersão Detox para Engravidar | **Em aprovação (2026-12-04)**, `noindex`. Página interna pro time ver e baixar os estáticos de Natal (26 de feed em 3:4 e 4:5, 13 de stories, legendas e banco de imagens). Sem formulário, pixel nem rastreio. Fonte das peças fora do repositório, em `orgao-cc/webinar-conceber/criativos-natal/` |
| `/criativos/programa-conceber-carrinho-aberto/` | [criativos/programa-conceber-carrinho-aberto/index.html](../../criativos/programa-conceber-carrinho-aberto/index.html) | Carrinho aberto · Programa Conceber · ads estáticos | **Página interna (2026-12-13)**, `noindex`. O time baixa os 5 estáticos de carrinho aberto (E49 a E53), cada um em feed 1080×1440 e stories 1080×1920, na identidade da página nova do Programa Conceber; botão por arquivo com o nome no padrão `[PC][DDTM][E][49] ABRI AS VAGAS.jpg` e zip com tudo. Sem formulário, pixel nem rastreio; fontes locais, nada de fora. Fonte das peças fora do repositório, em `orgao-cc/marca-conceber-2027/criativos-carrinho/` |
| `/gerador-utm/` | [gerador-utm/index.html](../../gerador-utm/index.html) | Gerador de UTM · Órgão | **Ferramenta interna (2026-12-05)**, `noindex`. Cola o link da página, escolhe o canal e copia o link com `utm_` e `vk_source`; atalho pro link do WhatsApp do comercial (`/wpp/`), que salva frase e tag no n8n (`pc-wpp-link`, `pc-wpp-links`). Antes em luansantos.com.br/orgao/gerador-utm. **Sai sem os números de venda e de cadastro do Órgão** (cartões do topo, seção "O que 2026 mostra" e fontes do Metabase), porque este repositório é público: o `montar.mjs` corta os trechos marcados `so-interno` na fonte. **Não editar à mão**: sai de `orgao-cc/design-system/fonte/gerador-utm.html` pelo `montar.mjs`, com o logo `orgao-no-escuro.webp` na mesma pasta |
| `/relatorio/` | [relatorio/index.html](../../relatorio/index.html) | Programa Conceber — Relatório de Fertilidade | Relatório dinâmico; depende de integração HTTP |
| `/tech/` | [tech/index.html](../../tech/index.html) | Mapa Mental — Gestão Tech & Operações | Mapa de gestão tech e operações |

## Telefone com país (todas as páginas com formulário)

Desde 2026-11-23 todo campo de WhatsApp tem a bandeira do país, já em Brasil, com opção de trocar (pedido do Luan:
tem quem use número dos Estados Unidos, Portugal...). Quem faz é [`/shared/telefone.js`](../../shared/telefone.js),
carregado antes do script de cada página: liga sozinho em todo `<input type="tel">` (inclusive em modal e no quiz),
faz a máscara do Brasil e dá à página `TelPais.numero(campo)` = `+DDI DDD número`. Digitar ou colar com `+` troca o
país sozinho. As páginas mandam o número completo e o `ddi`; os fluxos do n8n (inscrição do webinar, termômetro, quiz)
aceitam número de fora. O checkout (Hotmart/Guru) só recebe o telefone preenchido quando é do Brasil: número de fora a
pessoa digita lá. Página nova com formulário: pôr `<script src="/shared/telefone.js?v=1"></script>` antes do script dela.

## Redirecionamentos e fallback

| Origem | Destino | Fonte |
| --- | --- | --- |
| `/` | `/jpe/cc-v7b/` (301) | [`_redirects`](../../_redirects) |
| `/jpe/cc-v7-bkp1/*` | `/jpe/cc-v7/` (301) | [`_redirects`](../../_redirects) |
| Fallback 404 | `/jpe/cc-v7b/` | [`404.html`](../../404.html) |

O comportamento efetivo depende da hospedagem interpretar as regras. O nome de uma variante ou sua posição na lista não determina qual campanha está ativa.

## Atualização

Ao criar, remover ou mudar uma página, confira seus assets e scripts, atualize esta tabela e mantenha o histórico das variantes. Não apague uma versão por inferir que um número menor está obsoleto.
