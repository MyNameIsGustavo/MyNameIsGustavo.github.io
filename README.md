# MyNameIsGustavo.github.io - Portfólio pessoal

Código-fonte do site pessoal de **Gustavo Rocha Maia**, publicado no GitHub Pages em **https://mynameisgustavo.github.io/**.

O site é um portfólio profissional que apresenta quem é o Gustavo, sua trajetória, os projetos desenvolvidos (incluindo projetos de ERP TOTVS, integrações e inteligência artificial aplicada), a experiência internacional, a formação e as certificações, as palestras e o trabalho voluntário, e o canal no YouTube. Ele está disponível em quatro idiomas: português do Brasil, português de Portugal, espanhol e inglês.

## Seções do site

| Seção | Conteúdo |
| :--- | :--- |
| Sobre mim | Apresentação profissional |
| Trajetória | Experiência profissional ao longo do tempo |
| Projetos | Lista de projetos com as abas Visão geral, Animação 3D e Detalhes técnicos |
| Experiência internacional | Vivência acadêmica internacional |
| Mapa | Mapa com os países relacionados à trajetória |
| Formação e certificações | Cursos, graduações e certificações |
| Palestras e voluntariado | Participações em eventos e ações voluntárias |
| Canal no YouTube | Números e vídeos do canal |
| Grafo da carreira | Visualização das conexões entre experiências, habilidades e projetos |
| Contato | Formas de contato e links para a carta de apresentação e o currículo em PDF |

Além disso, o site mostra o calendário de contribuições do GitHub e tem uma página 404 personalizada.

## Funcionalidades

- **Quatro idiomas** (\`pt-BR\`, \`pt-PT\`, \`es\` e \`en\`), com escolha salva no navegador e detecção do idioma do visitante.
- **Seção de projetos com animações 3D** feitas em three.js. O conteúdo vem de \`data/projetos.json\` e é gerado no build, ficando no HTML estático para buscadores e leitores de tela. O three.js só é baixado quando alguém abre uma animação.
- **Carta de apresentação em PDF** em cada idioma, com GIFs animados dos projetos, além do currículo.
- **Números do canal no YouTube** atualizados automaticamente todos os dias por um workflow do GitHub Actions.
- **SEO**: \`sitemap.xml\`, \`robots.txt\` e links \`hreflang\`.

## Tecnologias

- HTML5, CSS3 e JavaScript puro (sem framework de interface)
- three.js e esbuild (animações 3D da seção de projetos)
- Playwright Core, gifenc e fontes IBM Plex (geração dos PDFs e GIFs da carta)
- Node.js (scripts de build e de atualização de números)
- GitHub Actions e YouTube Data API v3
- GitHub Pages (hospedagem)

## Estrutura do projeto

\`\`\`text
.
├── .github/workflows/youtube-stats.yml  # Atualiza diariamente os números do canal
├── 3d/                                  # Arquivos gerados da seção Projetos
├── carta/                               # PDFs da carta de apresentação, currículo e GIFs
├── data/
│   ├── projetos.json                    # Conteúdo dos projetos nos quatro idiomas
│   ├── carta.json                       # Textos da carta de apresentação
│   └── stats.json                       # Números do canal no YouTube
├── i18n/                                # Traduções (en, es, pt-PT)
├── img/                                 # Imagens, logos e ícones
├── tools/
│   ├── 3d/                              # Build da seção Projetos e cenas 3D
│   ├── carta/                           # Geração da carta em PDF e dos GIFs
│   └── update-stats.mjs                 # Busca os números do canal no YouTube
├── 404.html
├── index.html
├── robots.txt
├── script.js
├── sitemap.xml
└── styles.css
\`\`\`

## Como visualizar e editar

### Ver o site localmente

O site é estático. Sirva a pasta com qualquer servidor local, por exemplo:

\`\`\`bash
git clone https://github.com/MyNameIsGustavo/MyNameIsGustavo.github.io.git
cd MyNameIsGustavo.github.io
python3 -m http.server 8000
\`\`\`

Depois acesse http://localhost:8000.

### Atualizar a seção Projetos

Edite \`data/projetos.json\` e gere a seção novamente:

\`\`\`bash
cd tools/3d
npm install        # só na primeira vez
npm run build
\`\`\`

O passo a passo para adicionar um projeto está em [\`tools/3d/README.md\`](tools/3d/README.md). Ao publicar, atualize o parâmetro \`?v=\` do \`import('./3d/projetos.js?v=…')\` em \`script.js\` para evitar cache antigo.

### Gerar a carta de apresentação

\`\`\`bash
cd tools/carta
npm install        # só na primeira vez
npm run build      # gera os PDFs e os GIFs
npm run pdf        # gera só os PDFs
\`\`\`

É necessário ter o Google Chrome instalado (ou informar o caminho na variável \`CHROME\`). Os detalhes estão em [\`tools/carta/README.md\`](tools/carta/README.md).

### Atualizar os números do YouTube

O workflow \`Números do site\` roda todos os dias às 06:17 (horário de Brasília) e pode ser disparado manualmente. Ele usa a chave da YouTube Data API guardada no secret \`YT_API_KEY\`. Para rodar localmente:

\`\`\`bash
YT_API_KEY=sua_chave node tools/update-stats.mjs
\`\`\`

## Contato

- Site: https://mynameisgustavo.github.io/
- GitHub: https://github.com/MyNameIsGustavo
- LinkedIn: https://www.linkedin.com/in/gustavorochamaia/
