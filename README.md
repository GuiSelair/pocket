# Pocket

![Capa do Pocket](.github/cover.jpg)

O Pocket é um conjunto de ferramentas para editar, converter e comprimir imagens e outros arquivos do dia a dia, direto no navegador. Ele existe para processar tarefas pesadas de forma local, prática e sem complicação, sem instalar nada e sem enviar os arquivos para um servidor.

O trabalho acontece no próprio dispositivo: a tela continua leve enquanto o processamento roda em segundo plano. A arquitetura segue a do [Belt](https://github.com/GuiSelair/belt), com foco em manter a interface rápida mesmo quando o arquivo é grande.

## Métricas de uso

O site usa o Google Analytics 4 para medir quais ferramentas são usadas. A tag só é carregada quando `NEXT_PUBLIC_GA_MEASUREMENT_ID` está definida no build (veja `.env.example`), e nenhum evento é enviado a partir de `localhost`.

| Evento           | Quando                                     |
| ---------------- | ------------------------------------------ |
| `page_view`      | Mudança de página                          |
| `tool_run`       | Imagem aceita em uma ferramenta            |
| `tool_download`  | Download do resultado                      |
| `tool_error`     | Arquivo recusado ou falha no processamento |
| `outbound_click` | Clique no link do GitHub                   |

Os eventos levam apenas categorias, como ferramenta, formato e faixa de tamanho. Nome do arquivo, conteúdo da imagem e medidas exatas nunca são enviados.

## Tecnologias

- Next.js
- React
- TypeScript
- Chakra UI
- Web Workers
- WebAssembly
