# Site MAAC Mídia

Site estático feito com HTML, CSS e JS puros. Não precisa instalar nada nem compilar.
Cada alteração enviada ao GitHub é publicada sozinha pelo Render.

## Estrutura
- `index.html`: página inicial.
- `megui/index.html`: capítulo completo do case Megui.
- `css/style.css`: visual do site (cores, fontes, layout).
- `js/main.js`: fita que acompanha a rolagem, esteira de produtos, galerias, conversa de dúvidas e formulário que monta a mensagem do WhatsApp.
- `assets/img/`: logos, favicon e artes.
- `render.yaml`: configuração do Render.

## Ligar o domínio (só uma vez)
1. No Render, abra o serviço **maac-midia**, vá em **Settings → Custom Domains → Add Custom Domain** e digite o domínio (ex.: `maacmidia.com.br`). Depois adicione também o `www.maacmidia.com.br`.
2. O Render mostra quais registros criar. No painel onde o domínio foi comprado (Registro.br, Hostinger etc.), crie os dois:
   - para `www`: registro **CNAME** apontando para o endereço `maac-midia….onrender.com` que o Render mostrar;
   - para o domínio sem www: o registro **A** (ou ALIAS/ANAME) com o IP que o Render mostrar.
3. Espere alguns minutos e clique em **Verify**. O cadeado (HTTPS) é ativado automaticamente.

## Trocar o número do WhatsApp
Em `js/main.js`, altere `const WHATSAPP = "5531993181939";`. No HTML, procure por `5531993181939` e substitua também.

## Adicionar um case novo
1. Salve as artes em `assets/img/` com os nomes `nome-01.webp`, `nome-02.webp` e assim por diante.
2. Em `js/main.js`, acrescente em `GALERIAS` a linha `nome: { titulo: "…", fotos: seq("nome", N) }`.
3. Em `index.html`, copie um bloco `<button class="work" data-gallery="…">` e troque o nome, a imagem e o texto.

## Trocar um card da esteira
A esteira fica logo depois da abertura, em `index.html` (procure por `ESTEIRA DE PRODUTOS`).
Cada card é um bloco `class="bcard"`. Para trocar a foto, salve uma imagem 800×600 em `assets/img/` e mude o `src`.

## Serviços e pacotes (vitrine)

Fica no `index.html`, na seção `id="vitrine"`.

- **Pacotes**: cada um é um `<article class="pac">`. Para mostrar preço, coloque logo abaixo do `<p class="pac__sub">`:
  `<p class="pac-real__price"><small>a partir de</small> R$ 000</p>`
- **Serviços avulsos**: cada um é um `<article class="vit__card" data-c="...">`. O `data-c` define em qual filtro ele aparece
  (`social`, `trafego`, `marketing`, `design`, `tech`, `video`). O botão "Pedir orçamento" já abre o WhatsApp com o nome do serviço.

## Protótipos

Ficam em `/prototipos/` (cardapio, agendamento, sistema). Todos usam negócios fictícios e não enviam nada de verdade.
Os prints dos cards da página inicial são `assets/img/proto-cardapio.webp`, `proto-agenda.webp` e `proto-sistema.webp`.
