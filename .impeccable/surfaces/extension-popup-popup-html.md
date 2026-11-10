---
version: 1
slug: "extension-popup-popup-html"
primary_target: "extension/popup/popup.html"
related_targets: ["extension/content/chat/chat.js"]
---

# Streaming Duo v2: popup e chat

Escopo: popup da extensão (360px, abas Sala e Sugestões) e chat lateral na página de episódio da Netflix (Shadow DOM, ao lado do player). Modo: Operate.

Público e tarefa: o casal criando ou entrando numa sala, conferindo se está conectado e sincronizado, e conversando enquanto assiste, muitas vezes em tela cheia. Restrições: JS puro sem build, lógica de sync intocada, atalhos da Netflix bloqueados no chat, AA, alvos de 44px.

Momento memorável: o medidor de sobreposição, dois círculos que se encaixam quando os dois estão no mesmo ponto.

Em aberto: reações por cima do vídeo, "está digitando", cor personalizada e modo "só eu controlo" (layout preparado, sem lógica).

## Direction contract

THESIS: Tudo é lido como dois círculos e uma tela: azul sou eu, roxo é a outra pessoa, e o estado da sessão aparece na sobreposição dos dois. Recusa o painel genérico de watch party, escuro com brilho neon e chat cobrindo o vídeo.

OWN-WORLD: Fundo tinta #0B0D17, superfícies #141729 e #1C2038, linhas de 1px #2A2F4D. Azul #2E5BEF nas minhas ações (botão principal, minhas mensagens, meu avatar, foco). Roxo #7B4DFF na outra pessoa e na sala (card de convite, avatares e nomes dela, status da sala). Amarelo #FFC93C só em destaques com texto tinta (HOST, espera de carregamento, Em breve). Plus Jakarta Sans 700–800 nos títulos, 400–500 a 14–15px no corpo, numerais tabulares nos tempos. Cantos de 12 e 16px, badges em pílula, ícones de traço 1.75px. Sem gradiente, sem brilho, sem borda lateral colorida.

STORY: Num relance: estou numa sala, está conectado, estamos juntos. Uma ação por estado: Criar sala, Copiar, Sair. No chat, conversar ao lado do vídeo e ver quem pausou ou quando o player espera alguém.

FIRST VIEWPORT: Popup: cabeçalho com marca e nome, abas Sala e Sugestões (esta com tag amarela "breve"). Sem sala: título "Comece uma sessão", campo de nome, botão azul "Criar sala" de largura total, dica do link. Sala ativa: linha de status, card roxo do convite com link e Copiar, membros com avatar de inicial e HOST, bloco de tempo com o medidor, Sair discreto. Chat: coluna de 380px à direita do player encolhido; cabeçalho (marca, sala, "2 conectados · em sincronia", copiar e recolher), conversa, campo e enviar azul embaixo.

FORM: Operate, mundo fixado pelo brief do autor; o sorteio de direção rodou depois, só para registro, e o brief fixado vence o sorteio. Movimento assinatura: medidor de sobreposição, dois círculos (azul eu, roxo outro) cuja distância codifica a diferença de sincronia; sobrepostos com o play amarelo na interseção quando em sincronia, separados por um vão visível na espera e fora de sincronia. Aparece no logo, no bloco de tempo do popup e no cabeçalho do chat. seed:bd76fdcac61da0d2

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
