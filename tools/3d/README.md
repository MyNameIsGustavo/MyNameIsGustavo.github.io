# Seção Projetos

Esta pasta gera a seção Projetos do site: a lista de projetos com as abas Visão geral, Animação 3D e Detalhes técnicos, e as animações em three.js.

## Build

```
cd tools/3d
npm install        # só na primeira vez
npm run build
```

O build faz duas coisas:

1. `inject.mjs` escreve a seção em português no `index.html`, entre os marcadores `projetos:cabeca` e `projetos:corpo`. Assim o conteúdo fica no HTML estático, para buscadores, leitores de tela e quem navega sem JavaScript. Não edite à mão o que está entre os marcadores.
2. `build.mjs` gera a pasta `3d/` na raiz do site. Lá ficam `projetos.js`, o controlador da seção (cerca de 11 KB), e as partes que ele carrega sob demanda: os textos de cada idioma, o motor com o three.js e uma parte por cena. O three.js só baixa quando alguém abre uma aba Animação 3D.

Ao publicar uma mudança, troque o `?v=` do `import('./3d/projetos.js?v=…')` no `script.js`, para o navegador não usar a versão antiga do cache. As outras partes levam um hash no nome e não precisam disso.

## Onde fica cada coisa

- `data/projetos.json`: o conteúdo dos projetos nos quatro idiomas. É a única fonte de texto da seção.
- `projetos/secao.js`: o controlador, com as abas WAI-ARIA, o link direto, uma cena por vez e a troca de idioma.
- `projetos/markup.js`: o HTML da seção. O build e a troca de idioma usam o mesmo código, então as duas versões não divergem.
- `projetos/dados.mjs`: lê o JSON no build, confere os campos e troca `{{chave}}` pelos nomes de `nomes`.
- `cenas/<cena>.js`: uma animação por arquivo.
- `lib/`: o motor (`engine.js`), as peças comuns (`core.js`) e os componentes (monitor, banco de dados, tubo de dados, operário etc.).

## Como adicionar um projeto

1. Em `data/projetos.json`, acrescente um item em `projetos`. A posição na lista é a ordem no site, e o primeiro item abre selecionado.
   - `id`: minúsculas, números e hífens. Ele vira o endereço `#projetos/<id>`.
   - `onde`: `Alberflex` ou `Unicamp`. Define o selo na lista e o logo.
   - `cena`: o nome do arquivo da animação em `cenas/`, sem `.js`.
   - `todo`: o que ainda falta confirmar. Não aparece no site.
   - Um bloco por idioma (`pt-BR`, `pt-PT`, `es`, `en`) com `nome`, `status`, `periodo`, `problema`, `solucao`, `resultado`, `papel`, `tecnologias` (lista), `detalhesTecnicos` (`arquitetura` e a lista `integracoes`) e `cena` (`titulo`, `alt` e `rotulos`; `capitulos` é opcional).
   - Os textos aceitam `<strong>`. Um campo vazio (`""`) some do site.
2. Se o projeto tiver animação, crie `cenas/<cena>.js`. Enquanto o arquivo não existir, o projeto aparece sem a aba Animação 3D.
3. Rode `npm run build`. Se faltar um campo ou um idioma, o build para e diz qual.

## Contrato de uma cena

Um arquivo em `cenas/` exporta:

- `DURACAO`: a duração do loop, em segundos.
- `FINAL`: o quadro mostrado parado para quem prefere menos movimento (`prefers-reduced-motion`).
- `TIMELINE`: os trechos do roteiro, no formato `{ nome: [início, fim] }`.
- `CAPITULOS` (opcional): `[{ inicio, quadro }]`, na mesma ordem de `cena.capitulos` no JSON. O botão do capítulo leva a `inicio`, ou a `quadro` com a animação parada, e a legenda acompanha o tempo.
- `build({ textos, lang, palco })`: monta a cena e devolve `{ scene, vistas, vista, encaram, sombra, update(t, p), lang(l, textos) }`. `textos` são os `rotulos` do idioma.

Siga o estilo da cena do Gerenciador de Etiquetas: câmera isométrica, as peças de `lib/`, rótulos com `rotulo()` e as cores de estado (verde `#5FBF8A` para certo, âmbar `#E89B3C` sempre com "!" para atenção, vermelho `#E0574A` para erro). O motor cuida do resto: um único renderer WebGL para a página, só uma cena montada por vez, a memória da GPU liberada ao trocar de aba e a qualidade reduzida em aparelhos lentos.

## Endereços

- `#projetos/<id>` abre o projeto na Visão geral.
- `#projetos/<id>/3d` abre na Animação 3D, e `#projetos/<id>/detalhes` abre nos Detalhes técnicos.
- Os endereços antigos continuam valendo: `#alberflex` leva à seção, e `#caso` leva a `#projetos/gerenciador-etiquetas/3d`.

## Confidencialidade

O repositório é público. Os nomes internos da empresa (tabelas, esquemas, filial) ficam em `nomes`, no JSON, e entram nos textos como `{{chave}}`. Para trocar um nome por um genérico, mude o valor e rode o build. Um nome só deixa de ser público se não estiver em nenhum arquivo versionado, inclusive no histórico do git.
