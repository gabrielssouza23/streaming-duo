# Logo do Streaming Duo

![Logo horizontal](kit/png/streaming-duo-horizontal-1200.png)

## A ideia

**D de Duo.** A haste azul é você, o bojo roxo é a outra pessoa, e juntos eles formam o D. O play amarelo fica entre os dois e atravessa o vão que os separa: o que é dos dois é o play.

As cores são as mesmas da interface: azul é "eu", roxo é "a outra pessoa" e amarelo é destaque. Quem conhece o popup e o chat lê a logo sem explicação.

## Versões

| Versão | Arquivo | Quando usar |
|---|---|---|
| Símbolo, mestre | `kit/svg/streaming-duo-symbol.svg` | 48 px ou mais. É o `extension/assets/logo.svg`. |
| Símbolo, corte médio | `kit/svg/streaming-duo-symbol-medium.svg` | De 24 a 47 px: cabeçalho do popup, botão do chat, ícone de 32 px |
| Símbolo, corte pequeno | `kit/svg/streaming-duo-symbol-small.svg` | Só 16 px: ícone da barra do Chrome, favicon |
| Horizontal | `kit/svg/streaming-duo-horizontal.svg` (`-dark` para fundo escuro) | Versão principal com nome |
| Empilhada | `kit/svg/streaming-duo-stacked.svg` (`-dark` para fundo escuro) | Espaços quadrados ou altos |
| Só o nome | `kit/svg/streaming-duo-wordmark.svg` (`-white` para fundo escuro) | Quando o símbolo já aparece por perto |
| Uma cor | `kit/svg/streaming-duo-symbol-mono.svg`, `-black.svg` | Carimbo, gravação, impressão em uma tinta |
| Branco | `kit/svg/streaming-duo-symbol-white.svg` | Uma cor sobre fundo escuro ou foto |

Os cortes não são a mesma figura reduzida. Cada um foi redesenhado na grade de pixels do seu tamanho: no médio, uma unidade vale 1 px a 28 px de altura; no pequeno, 1 px a 16 px. Por isso o vão e as folgas continuam nítidos. Não use o mestre abaixo de 48 px nem os cortes acima da sua faixa.

Na versão em uma cor, o play vira o miolo vazado do D, já que sem as cores a folga em volta dele sumiria. A versão branca tem folgas uma unidade mais largas, porque branco sobre escuro parece mais grosso.

PNGs prontos: `kit/png/`. Ícones para web (favicon.ico, apple-touch, 192/512, maskable, manifest): `kit/web/`.

## Área de proteção

Deixe livre em volta da logo, dos quatro lados, uma distância igual a **X = a largura da haste azul**. A área cresce junto com a logo. No símbolo mestre, X tem 52 unidades de 256, ou cerca de 30% da altura do D.

## Tamanho mínimo

| Versão | Tela |
|---|---|
| Símbolo | 16 px (com o corte pequeno) |
| Horizontal | 120 px de largura |
| Empilhada | 64 px de largura |

## Cores

| Nome | HEX | RGB | Parte |
|---|---|---|---|
| Azul (eu) | `#2E5BEF` | 46, 91, 239 | haste |
| Roxo (você) | `#7B4DFF` | 123, 77, 255 | bojo |
| Amarelo (o play) | `#FFC93C` | 255, 201, 60 | play |
| Tinta | `#0B0D17` | 11, 13, 23 | nome em fundo claro, versão em uma cor |
| Papel | `#EEF0FA` | 238, 240, 250 | nome em fundo escuro |

Os valores de CMYK e Pantone não foram definidos. A logo hoje só vive em tela.

**Fundos aprovados.** A versão em cor vai sobre branco, Papel `#EEF0FA`, Tinta `#0B0D17` ou Superfície `#141729`. Para os outros casos:
- uma tinta em fundo claro: versão em uma cor;
- uma tinta em fundo escuro ou foto (sempre numa área calma): versão branca;
- nunca a versão em cor sobre um campo azul, roxo ou amarelo, porque uma das metades some.

## Tipografia

O nome é Plus Jakarta Sans ExtraBold (800), com espaçamento de −2%, convertido em contorno: os SVGs não dependem de fonte instalada. A fonte é a mesma da interface e tem licença OFL, que permite uso em logo (`extension/assets/fonts/OFL.txt`).

Na horizontal, a altura das maiúsculas é 42% da altura do D e o espaço entre símbolo e nome é quase uma haste. Na empilhada, as maiúsculas têm 30% da altura do D.

## Não faça

- Não estique, não gire e não espelhe. O D espelhado vira outra letra.
- Não troque as cores de lugar: o azul é sempre a haste e o roxo sempre o bojo.
- Não feche o vão entre haste e bojo nem a folga em volta do play.
- Não use a versão em cor em tamanho pequeno sem o corte certo.
- Não acrescente sombra, contorno, brilho ou gradiente.
- Não redigite o nome com a fonte; use os arquivos.
- Não use a cor de lente `#161BEF`. Ela pertence só ao medidor de sincronia da interface.

## Logo e interface

Os dois círculos continuam na interface, no medidor de sincronia e nos avatares, porque mostram as pessoas e o estado da sessão. A logo é um desenho à parte. Não monte a logo com os círculos do medidor nem o medidor com o D.

## Arquivos e histórico

- `kit/board/board.html`: prancha de apresentação com mockups (aba do navegador, ícone, README, adesivo, perfil, site). Também em PNG, em `kit/board/slides/`.
- `concepts/`: a exploração que levou ao D de Duo. São três conceitos (Alianças, Dois plays, D de Duo) mais a v1 de dois círculos, e a prancha `concepts.png`.
- O D de Duo foi escolhido em 10/11/2026 no lugar da v1. Em uma cor só, a v1 virava dois círculos iguais sobrepostos, a mesma estrutura de uma marca de pagamentos muito conhecida.

## Testes feitos

- Auditoria SVG (`svg_audit.py` da skill logo-design): 100/100 no mestre, nos dois cortes e na versão em uma cor. Não há texto vivo, máscara, traço nem filtro nos arquivos finais.
- Teste de pixel a 16, 32 e 48 px, sobre claro e escuro.
- Teste em uma cor e invertido, e teste de prateleira contra marcas de mídia, na fase de conceitos.
- Na extensão, o popup e o chat foram renderizados com a marca nova e o teste de ponta a ponta do chat passou (39/39).

## Pendências

- Uma busca de marca registrada antes de qualquer uso público (INPI, EUIPO e busca reversa de imagem). Nada aqui garante que a logo esteja livre.
- Masters em PDF/EPS para gráfica, se um dia houver impressão. Os SVGs já são só formas preenchidas e abrem em qualquer editor vetorial.
