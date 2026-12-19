# Pocket

O Pocket demonstra que operações pesadas podem rodar 100% no navegador, com Web Workers e WebAssembly e zero backend. O alcance vai além da edição de imagem, PDF e áudio: o foco é processar cargas intensas de forma local, prática e sem complicação.

Ele é construído sobre a arquitetura do [Belt](https://github.com/GuiSelair/belt), com foco em processar tudo fora da main thread: Web Workers e WebAssembly (WASM) cuidam das tarefas pesadas para a interface não travar. O tema, a tipografia e o layout base já estão definidos; as telas individuais das ferramentas ainda não.

## Tecnologias

- Next.js 16 (App Router, static export)
- React 19
- TypeScript
- Chakra UI 3
- Web Workers (processamento fora da main thread)
- WebAssembly (WASM)
- Vitest + Testing Library
- ESLint e Prettier
- GitHub Actions (CI)
