# /webinar/ — inscrição no webinar evergreen do Programa Conceber

Esqueleto montado em 12/11/2026 a partir da página https://webinar.isalatuf.com.br (mesma estrategista; o Luan
mandou o código-fonte e os prints do WhatsApp). A copy e o visual final entram depois: todo texto marcado como
`[a preencher: ...]` e toda caixa listrada são lugar de conteúdo.

## Como funciona (o que a página da Isa faz, e esta copia)

1. **Horários de 15 em 15 minutos.** A lista "Escolha um horário" mostra 3 opções: o **Agora** (próximo múltiplo de
   15 min no horário de Brasília, marcado com o ponto pulsando) e os horários fixos dos próximos dias
   (`horarios_fixos` no `js/config.js`: 07:00, 12:00 e 20:00, igual à Isa). Feriados em `feriados` não geram sessão.
   O "Agora" avança sozinho a cada 30 s, sem recarregar a página.
2. **Formulário** (nome, e-mail, WhatsApp, horário, mais um campo escondido contra robô) faz `POST` em
   `webhook_url` com `{ data: {...}, referrer }`. `data` leva `schedule` (ISO com `-03:00`, ex.:
   `2026-11-12T10:45:00-03:00`), `name`, `email`, `phone` (`+55` + dígitos), as UTMs, `utm_page`, `lancamento`,
   `form` e `source`, no padrão das outras páginas do Órgão.
3. **O n8n responde** `{ ticket: "WPJ-XXXXXXXX", name, email, phone }` com status 200. Qualquer outra coisa
   (ou `{ code: "..." }`) vira a mensagem de erro no formulário. Na Isa o n8n inscreve a pessoa no
   WebinarJam/EverWebinar (o ingresso `WPJ-` é de lá) e devolve o ticket.
4. **Página de obrigado** (`obrigado/`): lê o ingresso do `localStorage`, monta o link
   `wa.me/<número>?text=Quero confirmar minha inscrição. Meu ingresso é WPJ-....` e redireciona sozinha em 15 s.
   Dispara `working_lead` no `dataLayer` uma vez por inscrição.
5. **No WhatsApp**, a automação (Unnichat) reconhece o ingresso na mensagem e responde com o link da sala, data e
   hora; depois manda "estou ao vivo" na hora da sessão e a pesquisa rápida. Isso é todo no Unnichat/n8n, fora desta
   página.

Sem `webhook_url` no config, o formulário **simula** a resposta (ingresso aleatório `WPJ-`) e segue pra obrigado:
serve pra testar layout e fluxo sem backend.

## O que falta pra ir pro ar

- `webhook_url`: a URL do gatilho no n8n do Órgão (fluxo a montar: receber, inscrever no webinar, guardar o lead,
  mandar pro Unnichat, devolver o ticket).
- `whatsapp`: confirmar qual conexão do Unnichat responde (está a Marketing, +55 31 3191-9798).
- `lancamento`, `form`, `source`: a tag do lançamento, pra linha da Data Table do n8n e pro Mautic.
- Copy, imagens (WebP em `assets/`), nome de quem apresenta, título da aba e `description`.
- Tirar o `noindex` das duas páginas.
- Testar o pixel (Pixel X App) com navegador de verdade, como em toda página nova.

## Sala sem WebinarJam (demonstração, `sala/`)

Pergunta do Luan em 12/11: "preciso do WebinarJam mesmo?". Não. A `sala/` mostra a ideia: lê a hora da sessão (do
`localStorage` da inscrição ou de `?h=<ISO>&t=<ingresso>`) e faz sozinha o que a sala do WebinarJam faz:
contagem antes da hora; na hora, play no vídeo gravado já no minuto certo (quem entra atrasado pega do meio), sem
barra nem pausa, "toque para ouvir" porque o autoplay nasce mudo; cartão de oferta no minuto `sala.oferta_minuto`;
pergunta pelo WhatsApp (o Unnichat responde); "você está assistindo há N min" e, a cada minuto, o sinal de presença
(aqui só no console; de verdade vai pro n8n/Supabase e vira tag no Unnichat); no fim do vídeo, "sessão encerrada, sem
replay". Pra mostrar: `sala/?demo=antes`, `?demo=aovivo`, `?demo=oferta`, `?demo=fim`. O vídeo em `sala.video_url` é um
exemplo público (Big Buck Bunny no archive.org), só pra ter imagem; o real vai pro Panda ou Cloudflare Stream.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | página de inscrição (hero com formulário, faixa, prova, mecanismo, fé, pra quem é, fecho, quem apresenta, barra fixa, modal) |
| `obrigado/index.html` | confirmação pelo WhatsApp |
| `js/config.js` | tudo que muda por campanha |
| `js/app.js` | horários, formulário, modal, barra fixa |
| `js/obrigado.js` | link do WhatsApp e contagem |
| `css/style.css` | esqueleto visual (paleta da `jpe/cc-v11`) |

## Inscrição da imersão: 3 versões (17/11/2026)

- Pedido da Bruna: a copy do doc "PÁGINA WEBNÁRIO - DPE" com as 3 headlines, cada uma numa cor.
  `v1/` oliva (marca do Detox) com a H1 · `v2/` rosé com a H2 · `v3/` café com a H3.
- Editar sempre `_modelo.html` (e `css/captura.css`) e rodar `node webinar/montar-versoes.mjs`; os `v*/index.html` são gerados.
- Imagens em `img/` (WebP, 1,4 MB): fotos do ensaio da Talita, marca do Detox, 15 prints e 17 fotos de alunas que a Bruna mandou.
- O primeiro horário já vem escolhido no formato da copy ("Quarta-feira, 18/11, às 7h"); a linha
  "Imersão gratuita · Ao vivo · [data e horário]" mostra a próxima sessão. O formulário manda também `vk_source` e `vk_ad_id`.
- Continua em modo de teste (sem `webhook_url`) e `noindex`. Fica só nesta branch (prévia), fora da main.

## v4 de Natal (04/12/2026)

- O que é: a inscrição da imersão com a copy de Natal (`v4/`), aprovada pelo Luan pra subir em `/webinar/v4/`.
  Mesmo formulário, horários, modal e barra fixa das outras (usa o `js/app.js` e o `js/config.js` sem mudança;
  a página só troca `form`/`source` pra `webinar_v4`).
- Arquivo próprio: `v4/index.html` com `css/v4.css`. **Não sai do `montar-versoes.mjs`** e não usa o `_modelo.html`
  nem o `css/captura.css`; mexer na v4 é mexer nesses dois arquivos.
- Movimento de entrada só da v4: `js/v4-bibliotecas.js` (GSAP, ScrollTrigger e SplitText 3.15.0 juntos, sem CDN) e
  `js/v4-movimento.js` (blocos marcados com `data-mov`). O texto nasce visível; sem JavaScript ou com movimento
  reduzido nada se esconde. O topo não anima.
- Imagens `img/natal-*.webp`: as fotos do ensaio da Dra. Talita (sem IA nela) e os cenários de Natal gerados no
  Magnific. A foto do topo é a 079 recortada e montada sobre a parede (`natal-talita-topo.webp` no celular,
  `natal-talita-topo-largo.webp` no computador). Como cada uma foi feita, com os prompts e o script da montagem, está em
  `orgao-cc/material-conceber/natal-v4/LEIA-ME.md`, fora deste repositório.
- Continua `noindex`. No rotador `r.grupoconceber.com/webinar-detox/` desde 04/12/2026; sai depois do Natal (Elisa, 16/12). Fora da dash de conversão.

## v5 na marca nova (16/12/2026)

- O que é: a inscrição da imersão com a copy da v2, palavra por palavra, no design da direção v5 do Grupo Conceber
  (marca nova). Aprovada pela Elisa em 16/12; o Luan mandou subir em `/webinar/v5/`.
- Pasta própria: `v5/index.html` com `v5/css/v5.css`, `v5/img/`, `v5/fontes/` (Google Sans Flex e Redaction, com o
  `OFL.txt`) e `v5/js/` (GSAP e ScrollTrigger locais, `movimento.js`, `telefone.js`, igual ao `/shared/telefone.js`).
  Não sai do `montar-versoes.mjs`. Só entraram os arquivos que a página usa; a fonte de trabalho, com as levas
  guardadas e os prints, fica em `orgao-cc/webinar-conceber/v5/`, fora deste repositório.
- Config: usa o `js/config.js` compartilhado (feriados, lançamento e webhook iguais aos das outras) e troca só
  `form`/`source` pra `webinar_v5`.
- `v5/js/app.js` é próprio: o da v2 com a trava `window.PRODUCAO` (definida no `index.html`). O envio pro n8n, a ida
  pra `obrigado/` e o onePixel só acontecem em `p.grupoconceber.com`; em `127.0.0.1` o formulário valida e mostra o
  sucesso sem chamar ninguém.
- `noindex`, como a v2 e a v4. No rotador `r.grupoconceber.com/webinar-detox/` desde 16/12/2026 14h04 (v2, v4 e v5, um terço cada; OrgãoDash, Lançamentos > PCT58 > Rotador). Ainda fora da dash de conversão.

## v6, rosa (25/12/2026)

Inscrição da Imersão Detox para Engravidar, cópia do Figma `z1XatanpIQaZLHicacFSBz` (quadros 1:678 computador 1920 e 1:909 celular 390). Headline A: "7 dias para desinflamar e preparar o seu corpo para engravidar, sem ir direto para a FIV." Mesma mecânica da v5: `js/app.js` e `js/telefone.js` são cópias, horários e webhook vêm do `/webinar/js/config.js`, `form`/`source` = `webinar_v6`, e o envio real só acontece em `p.grupoconceber.com` (`window.PRODUCAO`); fora dele valida e mostra sucesso sem chamar ninguém. Sem modal e sem barra fixa: os botões levam a `#inscricao`. CSS em 4 degraus: base 390, 768, 1200 e 1680 (o quadro de 1920); só a base e o de 1680 são medidas do Figma (o rodapé do tablet é desenho próprio, e o do computador sai do Figma de propósito: links na margem direita e respiro igual em cima e embaixo).

Movimento: `js/movimento.js` com GSAP, ScrollTrigger e SplitText 3.15.0 locais. O topo usa `data-abre` e as seções usam `data-mov` (titulo, sobe, cartao, foto, print, polaroide); cada peça entra uma vez, ganha a classe `foi` e perde os estilos inline. Só a classe `mexe` no `<html>` esconde alguma coisa: ela é posta por script no `<head>`, nunca com movimento reduzido, e sai se o movimento não começar em 3 s ou der erro. O título só fica dividido em palavras enquanto anima, então a quebra de linha é sempre a do navegador.

Fontes Fraunces e Inter variáveis (OFL) em `v6/fontes/`; o WebKit do Playwright no Windows não desenha os pesos delas, então confira peso no Chromium ou num iPhone. Imagens provisórias no Figma: fotos de família, card 1, Termômetro e 3 prints. Material de trabalho e scripts de medição em `orgao-cc/webinar-conceber/v6/_trabalho/`, fora do repositório.

## v7, verde-escura (25/12/2026)

Página de inscrição da Imersão Detox para Engravidar, feita do Figma `z1XatanpIQaZLHicacFSBz` (quadros `1:2`, 1920, e `1:230`, 390), com a headline B: "Endometriose, SOP, baixa reserva? Descubra o que está impedindo o seu positivo.". Mesma mecânica da v5 (horários, validação, webhook, obrigado, onePixel, `noindex` e envio só em `p.grupoconceber.com`), com `form` e `source` = `webinar_v7`. O `js/telefone.js` é o da v5; o `js/app.js` muda só o rótulo do horário, dividido em trechos para caber no celular. Sem janela de inscrição e sem barra fixa: os botões descem até `#inscricao`.

Movimento em `js/movimento.js`, com GSAP, ScrollTrigger e SplitText 3.15.0 locais: `data-topo` marca o que entra ao abrir, `data-m` o que entra na rolagem e `data-conta` os números. O CSS só esconde com a classe `mexe` no `<html>`, posta no `<head>` e retirada por tempo de segurança, e o movimento reduzido desliga tudo. Os títulos são divididos só durante a entrada, com as quebras de linha fixadas, e voltam ao HTML original. Não chamar `ScrollTrigger.refresh()` quando as fotos carregam: ele corta a rolagem suave dos botões; por isso toda imagem precisa de `width` e `height`.

O rodapé tem três arranjos: empilhado no celular, logo e links nas pontas com o texto embaixo de 700 a 1279 px, e uma linha só a partir de 1280. Fontes Newsreader, Figtree e DM Mono hospedadas em `fontes/`, um arquivo por peso, porque o WebKit mostrou tudo no peso 400 com a fonte variável; o `"opsz"` é declarado em cada tamanho de título, e quem mudar o tamanho muda o `opsz` junto. As imagens são de Natal, e há fotos e prints provisórios a trocar. Material de trabalho em `orgao-cc/webinar-conceber/v7/`, fora do repositório.
