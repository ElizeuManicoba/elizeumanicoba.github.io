# Auditoria técnica e editorial

Data da verificação: 8 de dezembro de 2026.

## Resumo executivo

O site está publicado e funcional em `https://elizeumanicoba.com.br/`. A arquitetura é simples e adequada: código-fonte HugoBlox em `main`, compilação por GitHub Actions, artefato estático em `master` e entrega pelo GitHub Pages com domínio próprio.

Os maiores riscos encontrados não eram de disponibilidade, mas de processo: ausência de validação em pull requests, documentação inconsistente e uma alteração manual em `master` que seria perdida no próximo deploy. Esta entrega corrige esses pontos sem alterar DNS nem conteúdo factual.

## Evidências verificadas

### Repositório e permissões

- Repositório público: `ElizeuManicoba/elizeumanicoba.github.io`.
- Branch padrão e publicada: `master`; código-fonte: `main`.
- O conector leu o repositório público antes da instalação, mas recebeu 403 ao tentar criar a branch. A criação funcionou após a instalação autorizada pelo proprietário.
- Não havia pull requests nem issues abertas no momento da auditoria.
- As branches apareciam sem proteção e a coleção de rulesets estava vazia. Endpoints administrativos detalhados não estavam disponíveis para a integração.
- Uma verificação por padrões no código-fonte encontrou a referência esperada a `secrets.GITHUB_TOKEN` e nenhuma chave em texto puro entre os padrões pesquisados. O histórico não foi submetido a uma auditoria de segredos.

### Build e deploy

- Stack: HugoBlox Kit, Hugo Extended `0.162.0`, Node.js `22`, pnpm `10.14.0`, Go `1.26.x`, Tailwind CSS e Pagefind.
- `.github/workflows/deploy.yml` é acionado por push em `main` e grava `public/` em `master`. Antes desta alteração, usava `force_orphan: true`. A remoção dessa opção preserva o histórico da branch.
- A geração do artefato e a entrega pelo Pages são verificações distintas. A [documentação do GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) informa que pushes com `GITHUB_TOKEN` não acionam a compilação do Pages.
- O último deploy do código-fonte, commit `cd709352`, terminou com sucesso em 19 de outubro de 2026.
- `master` recebeu alterações manuais posteriores para `/mylife/`. Sem correção no código-fonte, o próximo deploy apagaria esse redirecionamento.

### Produção

- A home responde por HTTPS/2 com status 200 e cabeçalho `server: GitHub.com`.
- `elizeumanicoba.github.io` redireciona para o domínio próprio.
- Home, Ensino, Atuação, Blog, Publicações, `robots.txt` e `sitemap.xml` responderam com sucesso.
- `/mylife/` redireciona para `https://mylife.elizeumanicoba.com.br/`.
- `/argentina-portugal/` retorna 404; o código citado em uma conversa anterior não foi localizado no repositório nem na busca de repositórios da conta.
- A busca Pagefind foi testada com o termo “correlação” e retornou resultados coerentes.
- A inspeção em largura reduzida confirmou o menu compacto e a legibilidade da home. A busca foi testada no navegador. Uma auditoria completa de acessibilidade permanece no roadmap.

### SEO, acessibilidade e segurança

- Presentes: idioma `pt-BR`, viewport, descrição, canonical, Open Graph, sitemap, RSS, 404 personalizada e textos alternativos nas imagens principais.
- Dois ícones de contato apontavam para `PENDENTE-LINK-LINKEDIN` e `PENDENTE-ARQUIVO-CV`; ambos geravam 404 e foram removidos até existirem destinos verificados.
- A resposta do GitHub Pages não inclui CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` ou `Permissions-Policy` personalizados.
- O `_headers` gerado pelo módulo do Hugo é uma convenção da Netlify e não é aplicado pelo GitHub Pages.
- A página usa Google Fonts e links promocionais do HugoBlox, que devem ser considerados em uma futura revisão de privacidade e desempenho.

## Riscos remanescentes

| Prioridade | Risco | Tratamento recomendado |
| --- | --- | --- |
| Alta | `main` sem proteção visível | Exigir PR e o check `Validate source` após confirmar disponibilidade na conta. |
| Alta | `/argentina-portugal/` ausente | Recuperar o código original ou decidir formalmente que a rota continuará indisponível. |
| Média | Sem auditoria automatizada de links | Adicionar verificador local de rotas e arquivos após estabilizar a base. |
| Média | Cabeçalhos de segurança limitados pelo GitHub Pages | Aceitar a limitação ou avaliar CDN/proxy sem mudar DNS durante a análise. |
| Baixa | Dados sociais incompletos | Restaurar LinkedIn e CV somente com URLs fornecidas e verificadas. |

## Reversão

Para reverter após o merge, prepare um novo PR sobre `main` com a reversão seletiva. Preserve o redirecionamento em `static/mylife/` e o deploy sem reescrita de histórico. Valide o artefato e a entrega pelo Pages.
