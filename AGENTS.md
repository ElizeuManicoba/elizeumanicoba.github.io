# Instruções para agentes de desenvolvimento

## Objetivo

Manter `elizeumanicoba.com.br` profissional, rápido, acessível e sustentável, preservando a identidade, o conteúdo factual e as URLs públicas.

## Fonte da verdade

- Trabalhe sempre a partir de `main`, que contém o código-fonte Hugo.
- Faça alterações no código-fonte. O workflow grava os artefatos em `master`.
- Consulte `README.md`, `AUDIT.md`, `PROFILE.md`, `DESIGN_SYSTEM.md`, `ROADMAP.md` e `CHANGELOG.md` antes de mudanças relevantes.

## Regras obrigatórias

- Não altere DNS, domínio, `CNAME`, histórico Git ou dados pessoais sem uma tarefa explícita.
- Não invente credenciais, cargos, vínculos, certificações, publicações, contatos ou URLs sociais.
- Não exponha segredos ou dados privados; este repositório é público.
- Preserve rotas existentes. Se uma URL precisar mudar, crie e teste um redirecionamento.
- Prefira mudanças pequenas, reversíveis e sem novas dependências.
- Não faça edição manual no HTML gerado de `master`.
- Conteúdo financeiro deve ser educacional e sóbrio, sem promessas de rentabilidade ou recomendações individualizadas.

## Validação mínima

1. Instale dependências com `pnpm install --frozen-lockfile`.
2. Execute `pnpm run build`.
3. Verifique links afetados, responsividade, busca, metadados e rotas preservadas.
4. Confirme que não há `PENDENTE-`, credenciais ou arquivos privados no artefato público.
5. Registre a mudança em `CHANGELOG.md` quando ela afetar produção, arquitetura ou operação.

## Entrega

Use branch e pull request para mudanças relevantes. Informe arquivos alterados, testes executados, riscos, reversão e situação da publicação. Nunca afirme que algo foi publicado sem verificar a URL em produção.
