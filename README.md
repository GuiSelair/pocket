# Pocketbox

O Pocketbox é uma caixa de ferramentas simples para o público geral, voltada para edição rápida de imagem, PDF e áudio, com suporte a português e inglês. Tudo roda no navegador, de forma prática e sem complicação.

Ele é construído sobre a arquitetura do [Belt](https://github.com/GuiSelair/belt), com foco em processar tudo fora da main thread: Web Workers e WebAssembly (WASM) cuidam das tarefas pesadas para a interface não travar. O projeto ainda está na fase de arquitetura base, sem telas, até a definição do design system.

## Tecnologias

- Next.js 16 (App Router, static export)
- React 19
- TypeScript
- Web Workers (processamento fora da main thread)
- WebAssembly (WASM)
- Vitest + Testing Library
- ESLint e Prettier
- GitHub Actions (CI)
