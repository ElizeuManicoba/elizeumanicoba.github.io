# Site pessoal de Elizeu Maniçoba

Site acadêmico-profissional publicado em [elizeumanicoba.com.br](https://elizeumanicoba.com.br/), construído com Hugo Extended, um tema próprio (HTML, CSS e JavaScript sem frameworks) e Pagefind para a busca.

## Arquitetura e publicação

```text
main (código-fonte) → GitHub Actions → Hugo + Pagefind → master (artefato) → GitHub Pages
                                                        ↘ CNAME: elizeumanicoba.com.br
```

- `main` é a branch de referência para código, conteúdo e documentação. Desenvolva em branches de trabalho.
- [O workflow de deploy](.github/workflows/deploy.yml) compila após um push em `main` e grava o resultado em `master` com um commit que preserva o histórico.
- `master` contém apenas o artefato distribuído pelo GitHub Pages. Faça correções no código-fonte.
- O domínio próprio é mantido pelo campo `cname` do workflow de deploy. Não altere DNS ou `CNAME` sem uma tarefa explícita e validação externa.
- `static/mylife/index.html` preserva o redirecionamento público de `/mylife/` para `mylife.elizeumanicoba.com.br` em cada novo deploy.

## Desenvolvimento local

Requisitos reproduzidos pelo CI:

- Hugo Extended `0.162.0`
- Node.js `22`
- pnpm `10.14.0` (apenas para o Pagefind)

O tema não usa módulos Hugo, Go, Tailwind nem CDNs externas. Fontes (Source Serif 4, Inter, JetBrains Mono) e o CSS do KaTeX ficam em `static/` com suas licenças.

```bash
pnpm install --frozen-lockfile
pnpm run dev
```

O endereço local normalmente é `http://localhost:1313/`.

Para reproduzir a compilação de produção:

```bash
pnpm run build
```

## Onde editar

- Bio, formação, interesses e afiliação: `data/authors/me.yaml` (alimenta a home, o rodapé e os metadados)
- Home: `layouts/home.html` (estrutura) e `content/_index.md`
- Ensino e materiais: `content/ensino/` e `static/materiais/`
- Atuação profissional: `content/atuacao/_index.md` (os princípios ficam no front matter)
- Laboratório: `content/laboratorio/_index.md`; as visualizações ficam em `assets/js/lab.js` e são inseridas com `{{</* lab id="diversificacao" */>}}` (também `arrasto`, `tcl`, `media`)
- Blog: `content/blog/`
- Menu: `config/_default/menus.yaml`
- SEO e e-mail público: `config/_default/params.yaml`
- Templates: `layouts/` (estrutura do Hugo ≥ 0.146)
- Estilos: `assets/css/main.css` (tokens no topo; ver `DESIGN_SYSTEM.md`)
- Scripts: `assets/js/site.js` (tema, menu, busca, sumário), `assets/js/hero-sim.js` (figura da home)
- Redirecionamentos estáticos: `static/`

## Fluxo recomendado

1. Crie uma branch a partir de `main`.
2. Faça mudanças pequenas e preserve URLs existentes.
3. Execute `pnpm run build`.
4. Abra uma pull request; o workflow `Validate source` deve passar.
5. Revise o diff e só então faça merge em `main`.
6. Confirme o commit gerado em `master` e o deploy do Pages. Verifique as URLs públicas. Um push feito com o `GITHUB_TOKEN` do workflow pode exigir um acionamento separado do Pages. Veja a [documentação do GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## Documentação do projeto

- [Auditoria técnica](AUDIT.md)
- [Perfil](PROFILE.md) e [sistema visual](DESIGN_SYSTEM.md)
- [Roadmap](ROADMAP.md) e [histórico de alterações](CHANGELOG.md)
- Instruções para [agentes de desenvolvimento](AGENTS.md) e [Claude](CLAUDE.md)

Nunca registre credenciais, tokens, dados de clientes ou informações financeiras privadas neste repositório público.
