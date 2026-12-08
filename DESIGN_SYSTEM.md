# Sistema visual

Referência do estado implementado em 8 de dezembro de 2026. Os valores canônicos vivem em `config/_default/params.yaml` e os ajustes em `assets/css/hbx/blocks/elizeu/style.css`.

## Princípios

- Minimalista, sóbrio, acadêmico e profissional.
- Hierarquia clara, espaços generosos e poucos elementos decorativos.
- Componentes consistentes em desktop, tablet e celular.
- Evitar gradientes supérfluos, animações excessivas, excesso de cartões e padrões visuais genéricos de IA.

## Tokens principais

| Uso | Valor |
| --- | --- |
| Primária | `#1B3A4B` |
| Secundária | `#B08D57` |
| Fundo | `#FFFFFF` |
| Texto principal | `#18181B` |
| Fundo do rodapé | `#FAFAFA` |
| Texto do rodapé | `#52525B` |
| Neutros | Zinc |
| Tipografia | Pacote `geometric` do HugoBlox |
| Bordas | Raio pequeno (`sm`) |
| Espaçamento | `spacious` |
| Avatar | Arredondado; circular na home |

## Componentes e comportamento

- Cabeçalho branco, fixo, alinhado à direita, com logo, título e busca.
- Tema claro como padrão; seletor de tema desativado.
- Home com biografia, formação, interesses e três textos recentes.
- Cards de artigo com imagem, categoria, resumo e metadados.
- Rodapé minimalista com navegação essencial.
- Busca local via Pagefind, acessível por teclado e com filtros.

## Acessibilidade e conteúdo

- Manter contraste compatível com WCAG AA.
- Imagens informativas precisam de texto alternativo útil.
- Ícones de contato precisam de rótulo acessível e destino válido.
- Não depender apenas de cor para comunicar estado.
- Respeitar `prefers-reduced-motion` ao adicionar movimento.
- Preservar níveis de títulos em ordem lógica e foco visível.

## Critério para mudanças

Uma mudança visual deve resolver um problema documentado, reutilizar tokens existentes e ser validada no mínimo em largura móvel e desktop. Alterações de identidade exigem comparação visual e justificativa no pull request.
