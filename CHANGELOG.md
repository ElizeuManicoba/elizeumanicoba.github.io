# Changelog

Alterações relevantes deste projeto são registradas aqui. O formato segue princípios de Keep a Changelog, sem prometer versionamento semântico para conteúdo editorial.

## Não publicado

### Redesenho completo (branch `redesign/v2-editorial`)

- Substituído o HugoBlox por um tema Hugo próprio, sem Tailwind, Go/módulos nem CDNs. Fontes e CSS do KaTeX auto-hospedados.
- Nova identidade editorial-acadêmica: tipografia serifada, rótulos na margem, filetes, números tabulares; tema claro e escuro desenhados, com alternância manual.
- Home com retrato, afiliação UNI-RN em destaque, figura interativa (simulação de Monte Carlo: média × mediana), perfil, frentes, textos recentes e Laboratório.
- Nova seção `/laboratorio/` com quatro visualizações interativas (diversificação, arrasto da volatilidade, Teorema Central do Limite, "a média não basta"); duas delas também dentro dos posts relacionados.
- Artigos com sumário lateral, progresso de leitura, fórmulas renderizadas no build e navegação entre textos. Corrigido "1 minutos de leitura" → "1 minuto de leitura".
- Busca Pagefind em janela modal (⌘K / Ctrl+K / `/`), carregada sob demanda.
- Metadados: Open Graph com imagem, JSON-LD (`Person`, `WebSite`, `BlogPosting`).
- Workflows sem a etapa de Go; a validação também confere `/laboratorio/`.
- URLs preservadas: `/`, `/ensino/…`, `/atuacao/`, `/blog/…`, `/publicacoes/`, `/categories/…`, `/tags/…`, `/materiais/*.pdf`, `/mylife/`, `/index.xml`, `/sitemap.xml`.

### Governança (PR #2)

### Adicionado

- Documentação permanente de arquitetura, auditoria, perfil, sistema visual, roadmap e instruções para agentes.
- Workflow `Validate source` para compilar Hugo e Pagefind e conferir arquivos públicos em pull requests.
- Redirecionamento versionado de `/mylife/` para `mylife.elizeumanicoba.com.br`.

### Alterado

- README corrigido para refletir o domínio próprio e o fluxo real `main` → Actions → `master` → GitHub Pages.
- Deploy configurado para preservar o histórico de `master`.

### Removido

- Botões públicos de LinkedIn e currículo que apontavam para destinos provisórios inexistentes.

## 2026-11-09

### Alterado

- `/mylife/` passou a redirecionar para `mylife.elizeumanicoba.com.br` na branch publicada.

## 2026-10-19

### Alterado

- Interesses e textos recentes da página inicial foram atualizados.
- O deploy de `main` para `master` foi concluído com sucesso.
