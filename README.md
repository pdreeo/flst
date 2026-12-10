# FLST — site oficial

Next.js 16 (export estático) + TypeScript + GSAP + Lenis. Direção de arte em [DESIGN.md](DESIGN.md).

## rodar

```bash
npm install
node node_modules/next/dist/bin/next dev      # http://localhost:3000
node node_modules/next/dist/bin/next build    # gera /out, pronto para qualquer host estático
```

`?motion=full` força a coreografia completa em máquinas com "reduzir movimento" ligado;
`?intro=1` faz a abertura tocar de novo na mesma aba.

## publicar

Qualquer host estático serve a pasta `out/`. Defina `NEXT_PUBLIC_SITE_URL` com o domínio final
(na Vercel o domínio de produção é detectado sozinho) para que og:image, sitemap e canonical apontem certo.

### flst.com.br (Hostinger)

O domínio principal é servido pela Hostinger (conta `u243463497`, `public_html` de flst.com.br).
Para publicar: gere o build para a raiz do domínio, compacte `out/` (com o `.htaccess`) e faça o
deploy do arquivo pela API da Hostinger ("deploy static site archive"):

```bash
NEXT_PUBLIC_SITE_URL=https://flst.com.br node node_modules/next/dist/bin/next build
```

O GitHub Pages (https://pdreeo.github.io/flst/) continua sendo atualizado a cada push na `main`.

## adicionar um lançamento

1. salve a capa original (2000×2000) em `assets-src/covers/<slug>.jpg`;
2. se a capa tiver fundo branco puro, inclua o slug em `WHITE_GROUND` em `scripts/build-assets.mjs`;
3. rode `node scripts/build-assets.mjs` (gera AVIF/WebP em 480/960/1440 e a imagem de compartilhamento);
4. adicione o lançamento no topo de `RELEASES` em `lib/releases.ts` (datas, durações e IDs do Spotify).

O lançamento mais recente vira automaticamente o destaque, o "novo single" do hero e o fim da abertura.

## fontes dos dados

Tudo em `lib/releases.ts` foi lido do perfil oficial no Spotify e conferido no Deezer e no Apple Music
em 09.12.2026. Os originais das capas ficam intactos em `assets-src/`.
