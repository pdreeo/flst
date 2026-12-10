# FLST — direção de arte

## fonte primária

17 lançamentos no spotify (23.02.2025 → 08.12.2026), conferidos também no apple music e no deezer.
o que as capas dizem, juntas:

- **objeto sozinho em fundo branco.** fone embolado, boneco de palito, chave derretendo, anjo de pedra,
  copo de lean, gatinho, pica-pau, ícone de documento. quase todas têm fundo `#ffffff` exato.
- **memória de internet.** "slide to unlock" do iphone antigo, ícone de documento do mac os x, texto
  glitter, desenho de paint, selfie estourada em jpeg.
- **bicho.** gatos em seis capas, cachorro, cordeiros (banner), pica-pau.
- **títulos em minúsculas terminando em ponto.** `mood.` `agosto.` `alta.` — o ponto é a assinatura.
- **roxo só onde está o nome.** as duas capas que escrevem "flst" (FLST - 061 e flashes no quarto.)
  usam roxo/magenta; o lean de so sei fazer pluh. também.
- **noite.** FLST - 061 (estrada, neon) e saudade. (tela de bloqueio às 4:55).

## conceito: fundo branco.

o site é o fundo branco das capas, estendido. as capas de fundo branco se dissolvem na página e viram
objetos soltos. a página começa de dia (arquivo, objetos) e apaga a luz no lançamento em destaque:
dali em diante é noite (sobre, ouvir, rodapé), como a tela de bloqueio de saudade.

## tokens

| nome     | hex       | origem                                   | uso                                   |
|----------|-----------|------------------------------------------|---------------------------------------|
| paper    | `#ffffff` | fundo das capas                          | chão de dia                           |
| ink      | `#000000` | estêncil de rcks, / ERD, selo explícito  | texto de dia, wordmark                |
| graphite | `#6b6b6b` | —                                        | texto secundário de dia (5.3:1)       |
| night    | `#110e15` | sombra da estrada em FLST - 061          | chão de noite                         |
| haze     | `#a8a0b2` | —                                        | texto secundário de noite (7.6:1)     |
| neon     | `#fa0af1` | logo "FLST" da capa 061                  | luz: cursor, marcador de novo, foco   |

## tipo

uma família: **Mona Sans** (variável, `wdth` 75–125, `wght` 200–900). a largura é a hierarquia:

- wordmark `FLST`: wdth 125, wght 900 — maiúsculo, o nome oficial.
- títulos de lançamento: wdth 100, wght 650, tracking −0.045em, sempre como o artista escreveu.
- etiquetas/metadados: wdth 75, wght 500, 12–13px, algarismos tabulares, minúsculas.
- texto editorial: wdth 100, wght 400, 19–22px, entrelinha 1.45, linhas < 70 caracteres.

a largura também é movimento: o wordmark respira de 75 a 125 na abertura e comprime ao rolar;
títulos esticam no hover.

## layout

```
hero (100svh, branco)
+--------------------------------------------------------------+
| FLST                         arquivo  mood.  sobre  ouvir    |
|        [alta.]        [jogados]                [fóton.]      |
|   [agosto.]      [ERD]          [evento raro.]    [mood.]    |
| F  L  S  T   (largura total, base da tela)                   |
| projeto musical de Flosther        novo single: mood.        |
+--------------------------------------------------------------+

arquivo. (desktop: passeio horizontal fixado; régua do tempo real 02.2025 → 12.2026 embaixo)
 [01 obj]   [02 obj]      [03 obj]  ...  [17 obj]
 ─┼────────────────────────┼┼──┼─────┼┼──┼┼─┼─┼─  ← cada lançamento na data real
 modo "lista": índice tabular; capa segue o cursor com distorção (webgl)

mood. (destaque, fixado): a luz apaga, a capa vira tela acesa, um fio sai do conector do fone
e liga no player.

sobre. (noite): frase do spotify grande + ficha com dados verificáveis + banner dos cordeiros.

ouvir. (noite): tela de bloqueio — hora real do visitante, plataformas, "deslize para ouvir".
```

alinhamento: tudo à esquerda numa grade de 12 colunas com margens iguais; o centro só na tela de
bloqueio (é a citação de uma interface centralizada).

## princípios

1. o objeto é o protagonista; a interface fica muda em volta dele.
2. nada inventado: toda data, duração e parceria vem do spotify/deezer/apple music.
3. o movimento responde a algo (cursor, rolagem, clique) ou conta a passagem dia → noite.
4. um só momento ousado por seção. o resto quieto.
5. capas nunca são editadas: o branco da página é o branco delas.


---

## v2 — branco + pretos desbotados (dez/2026)

pedido do artista: manter o fundo branco e a abertura, tirar o passeio por data, explorar uma
composição mais autoral e uma paleta de pretos desbotados.

- **pretos desbotados, nunca #000.** `--ink #1e1d1b` (carvão), `--ink-2 #2c2b28` (grafite),
  `--soot #474540`, `--ash #73706a` (texto secundário), `--dust #bcb8b0` (fios), `--fog #efede8`
  (impressão fantasma). a tipografia grande usa `.worn`: uma máscara de tinta gasta gerada em
  `scripts/build-assets.mjs`. superfícies carvão levam `.grain`.
- **primeira tela: o nome + a fita.** "flst." enorme, as letras se alargam onde o cursor passa
  (eixo wdth). embaixo, todas as capas como lombadas de disco numa prateleira; a que está sob o cursor
  abre inteira no lugar, com a legenda acima. no celular, a fita vira carrossel com snap.
- **sem modo noite.** o destaque do mood. continua com o fio, agora sobre o branco: sem o quadrado
  da capa, o fio parece sair da foto e plugar no player.
- **arquivo = índice.** títulos grandes gastos, a capa derrete sob o cursor (webgl).
- **ouvir.** a tela de bloqueio vira um objeto carvão com granulação sobre o branco; plataformas em
  lista grande ao lado.
- rótulos entre parênteses — (mood.) (arquivo) (16) — são o sistema de navegação.
