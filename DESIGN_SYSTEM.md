# Sistema visual

Referência do tema próprio implantado no redesenho de dezembro de 2026. Os valores canônicos vivem no topo de `assets/css/main.css`.

## Conceito

Editorial-acadêmico: a página se comporta como um bom livro técnico. Tipografia serifada para leitura longa, rótulos em versalete na margem, filetes finos no lugar de cartões e sombras, números em fonte monoespaçada com algarismos tabulares. Movimento e gráficos aparecem só quando explicam algo.

## Princípios

- Minimalista, sóbrio, acadêmico e profissional; nada de gradientes, sombras de cartão ou ornamentos genéricos.
- Hierarquia por tipografia e espaço, não por caixas.
- Visualizações com propósito didático, premissas declaradas e rótulo "simulado" quando houver simulação.
- Claro e escuro como temas desenhados (não inversão automática), seguindo o sistema e com alternância manual persistida.
- Desempenho e privacidade: sem CDNs, fontes auto-hospedadas, JavaScript pequeno e sem frameworks.

## Tokens

| Uso | Claro | Escuro |
| --- | --- | --- |
| Papel (fundo) | `#FBFAF7` | `#0E1417` |
| Papel 2 (faixas) | `#F3F1EC` | `#141C20` |
| Tinta (texto) | `#16191D` | `#E9E7E2` |
| Tinta 2 (texto secundário) | `#4B5157` | `#B0B5B9` |
| Filete | `#E3DFD7` | `#233037` |
| Azul-petróleo (identidade, botões, logo) | `#1B3A4B` | `#9CC3D6` |
| Latão (rótulos e destaques) | `#7A5C2C` texto · `#B08D57` decorativo | `#D6B47E` |

### Paleta de dados

Validada com o verificador do skill de visualização (banda de luminosidade, croma, separação para daltonismo e contraste ≥ 3:1 contra o papel).

| Série | Claro | Escuro |
| --- | --- | --- |
| 1 (azul) | `#1F6FA3` | `#4A98CF` |
| 2 (ocre) | `#C47A1E` | `#D08A2E` |
| 3 (vinho) | `#A23E6E` | `#C8669A` |

As séries sempre têm rótulo direto ou legenda; a cor nunca é a única pista.

## Tipografia

- Texto e títulos: Source Serif 4 (variável, com tamanho óptico).
- Interface, rótulos e legendas: Inter (variável).
- Números e dados: JetBrains Mono, algarismos tabulares.
- Escala fluida com `clamp()` (`--step--2` a `--step-4`); medida de leitura de 68 caracteres.

## Componentes

- Cabeçalho fixo translúcido com logo, navegação, busca (⌘K, Ctrl+K ou `/`) e alternância de tema; menu compacto abaixo de 900 px.
- Seções em duas colunas: rótulo em versalete na margem e conteúdo à direita (uma coluna no celular).
- Listas de textos em linhas com data monoespaçada, área e tempo de leitura; o blog agrupa por ano e filtra por área.
- Artigo: título grande, linha-fina em itálico, autoria, sumário lateral com seção ativa (textos longos), barra de progresso de leitura, tabelas com rolagem horizontal, fórmulas renderizadas no build (KaTeX), navegação anterior/próximo.
- Laboratório: blocos `lab` com controles, gráfico SVG com dica ao passar o mouse, leitura numérica e tabela com os dados.

## Movimento

- Entrada suave de seções ao rolar e transições entre páginas (View Transitions), ambos desligados com `prefers-reduced-motion`.
- A figura da home anima uma vez quando entra na tela; com movimento reduzido, aparece pronta.

## Acessibilidade

- Contraste AA nos textos; foco visível em latão; link "Pular para o conteúdo".
- Gráficos com `role="img"`, `aria-label` descritivo, leituras em `aria-live` e tabela equivalente.
- Ícones com rótulo acessível; títulos em ordem lógica.

## Critério para mudanças

Uma mudança visual deve reutilizar os tokens, ser validada em largura móvel e desktop, nos dois temas, e vir com captura de tela no pull request.
