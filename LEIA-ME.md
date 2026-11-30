# Site MAAC Mídia

Site estático (HTML + CSS + JS puro): não precisa de instalação nem de build.

## Estrutura
- `index.html`: todas as seções do site (textos)
- `css/style.css`: visual (paleta, fontes, layout)
- `js/main.js`: contatos, galeria dos cases, menu e formulário → WhatsApp
- `assets/img/`: logo (vermelho, branco e versão para fundo escuro), favicon e artes do portfólio

## Antes de publicar
1. Abra `js/main.js` e preencha o bloco `CONTATO` no topo (WhatsApp, Instagram, e-mail e CNPJ).
2. Em `index.html`, a tag `og:image` usa caminho relativo. Depois de ter o domínio, troque por
   `https://SEUDOMINIO/assets/img/og-image.jpg` para a prévia aparecer certinha no WhatsApp e nas redes.

## Como publicar
Envie a pasta inteira (com o `index.html` na raiz) para a hospedagem: Hostinger, HostGator,
Netlify, Vercel, Cloudflare Pages… Depois aponte o domínio para ela.

## Adicionar um case novo
1. Salve as artes em `assets/img/` como `nomedocase-01.webp`, `nomedocase-02.webp`, e assim por diante.
2. Em `js/main.js`, adicione em `GALERIAS`: `nomedocase: { titulo: "…", fotos: seq("nomedocase", N) }`.
3. Em `index.html`, copie um bloco `<button class="case" data-gallery="…">` e troque o `data-gallery`, a imagem e os textos.
