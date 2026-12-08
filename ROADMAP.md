# Roadmap

Atualizado em 8 de dezembro de 2026. As prioridades devem ser revistas após cada entrega relevante.

## P0 — Integridade operacional

- [x] Documentar arquitetura, publicação, perfil, sistema visual e protocolo de agentes.
- [x] Preservar no código-fonte o redirecionamento `/mylife/` que existia apenas na branch gerada.
- [x] Remover da interface os destinos provisórios de LinkedIn e currículo.
- [x] Adicionar compilação e verificação de rotas em pull requests.
- [x] Configurar o deploy para preservar o histórico de `master`.
- [ ] Mesclar a pull request de governança e confirmar o deploy em produção.
- [ ] Proteger `main` contra push acidental e exigir o check `Validate source`, se o plano do repositório permitir.

## P1 — Conteúdo e confiança

- [ ] Receber e validar a URL oficial do LinkedIn antes de restaurar o botão.
- [ ] Receber um currículo público atualizado antes de restaurar o botão de CV.
- [ ] Definir o destino da rota `/argentina-portugal/`; ela retorna 404 e o código do dashboard não foi localizado neste repositório nem nos repositórios pesquisáveis da conta.
- [ ] Revisar `Publicações` com identificadores e links verificáveis.
- [ ] Revisar textos institucionais e páginas de disciplinas com o proprietário.

## P2 — Qualidade técnica

- [ ] Adicionar verificação automatizada de links internos e arquivos referenciados.
- [ ] Definir orçamento de desempenho e registrar uma medição Lighthouse reproduzível.
- [ ] Fazer uma auditoria WCAG completa por teclado, contraste e leitor de tela.
- [ ] Avaliar hospedagem ou proxy que permita cabeçalhos de segurança; o arquivo `_headers` gerado para Netlify não é aplicado pelo GitHub Pages.
- [ ] Revisar dependências e automatizar atualizações com política de merge conservadora.

## Critério de conclusão

Cada item só é concluído quando há diff revisável, build verde, validação das URLs afetadas, documentação atualizada e confirmação explícita do estado de publicação.
