# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Duas pessoas, um casal que namora à distância, assistindo à mesma série na Netflix, cada uma no seu computador, em casa, geralmente à noite e muitas vezes em tela cheia. O trabalho delas é simples: começar o episódio juntas, ficar no mesmo ponto e conversar enquanto assistem, sem que a ferramenta roube a atenção do vídeo.

A v2 é para uso pessoal dos dois. Não há outros públicos confirmados.

## Product Purpose

Streaming Duo é uma extensão do Chrome que sincroniza o player da Netflix entre duas pessoas: quando uma pausa, dá play ou pula um trecho, o vídeo da outra acompanha. Existe porque o casal já usava uma extensão pronta e quis uma própria, privada e open source, sem os dados passando por serviços de terceiros.

Sucesso: abrir o link e já estar no mesmo ponto, nunca perder a sincronia sem saber por quê, e conversar sem que o teclado pause o vídeo.

## Positioning

Feita por um dos dois usuários, para os dois. Servidor próprio que só repassa mensagens e não sabe nada sobre Netflix; nenhum dado vai para terceiros.

## Operating Context

- O host abre um episódio, clica em Criar sala no popup e manda o link de convite (`netflix.com/watch/<id>?wp=<sala>`). Quem abre o link entra sozinho, já no ponto certo.
- O popup é aberto por um clique no ícone da extensão, sobre a aba da Netflix.
- O chat fica ao lado do player: o vídeo encolhe para dar espaço à barra lateral, como nas extensões de watch party conhecidas. Só reações rápidas (futuras) aparecem por cima do vídeo.
- Tela cheia é o modo normal de assistir; tudo precisa funcionar nela.

## Capabilities and Constraints

- Chrome Extension Manifest V3, JavaScript puro, sem build e sem framework.
- `page.js` (mundo MAIN) controla o player; `content.js` (mundo isolado) mantém o WebSocket; o popup fala com o `content.js` por `chrome.tabs.sendMessage`. A lógica de sincronização e o protocolo com o servidor já funcionam e não devem ser alterados pela UI.
- Protocolo: cliente envia `create`, `join`, `state`, `chat`; servidor envia `joined`, `state`, `member`, `host`, `promoted`, `chat`, `hold`, `error`. O servidor não devolve a própria mensagem de chat para quem enviou.
- Atalhos da Netflix (espaço pausa, F tela cheia) não podem disparar enquanto se digita no chat.
- O CSS da Netflix não pode vazar para a UI da extensão (Shadow DOM).
- Fora de escopo na v2: lógica de sugestões, reações rápidas, "está digitando", cor personalizada no chat, modo "só eu controlo". O layout deve deixar espaço para eles.
- Troca de episódio é manual para cada pessoa; salas vivem na memória do servidor.

## Brand Commitments

- Nome: Streaming Duo (curto: Duo).
- Idioma: português do Brasil, tom íntimo e direto, de quem fala com a pessoa do lado.
- Paleta e tipografia (Plus Jakarta Sans, local) foram definidas pelo autor no brief da v2. Regra de leitura: azul é "eu", roxo é "a outra pessoa".
- Logo: o "D de Duo". A haste azul (eu) e o bojo roxo (a outra pessoa) formam um D, e um play amarelo atravessa o vão entre os dois: o que é dos dois é o play. Escolhida pelo autor em 10/11/2026, no lugar dos dois círculos da v2. Arquivos e regras de uso em `docs/logo/`.
- Nada de gradientes, emojis como ícones ou cards com borda colorida lateral.

## Evidence on Hand

- `docs/demo.gif`: demonstração da sincronização da v1.
- README.md: arquitetura, protocolo e decisões técnicas.
- Não há depoimentos, métricas de uso nem usuários além do casal; não inventar.

## Product Principles

1. O vídeo é o protagonista. A extensão ocupa o mínimo e nunca cobre o que importa.
2. Estado sempre legível: conectado, em sincronia, esperando alguém carregar. Ninguém deve se perguntar "travou?".
3. Num relance, quem fez o quê: azul sou eu, roxo é a outra pessoa.
4. Zero fricção para quem recebe o convite: abrir o link basta.
5. Privado por padrão: nada além do necessário sai do navegador.

## Accessibility & Inclusion

Contraste AA, botões reais com rótulo, alvos de pelo menos 44px, foco visível por teclado e respeito a `prefers-reduced-motion`. O amarelo sempre leva texto escuro.
