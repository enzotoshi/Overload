# FichaFit

App de treino de academia para usar no celular.

## Como rodar

    npm install        # só na primeira vez
    npm run dev        # abre em http://localhost:5173

Para abrir no celular (mesmo Wi-Fi):

    npm run dev -- --host

Abra no celular o endereço que aparece em "Network".

## Fonte dos exercícios

Nomes e músculos vêm do [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (textos em domínio público).

## Pastas

- `src/main.tsx`: liga o React à página
- `src/App.tsx`: rotas (qual endereço mostra qual tela)
- `src/pages/`: uma tela por arquivo
- `src/components/`: peças reutilizáveis
- `src/db.ts`: o banco de dados (IndexedDB com Dexie)
- `src/busca.ts`: busca por nome, com apelidos em português
- `src/dados/catalogo.json`: a biblioteca (gerada por `npm run catalogo`)
- `scripts/`: gera a biblioteca; para somar exercícios, edite `scripts/extras.mjs`
- `src/estilos.ts`: classes de estilo repetidas
- `src/index.css`: cores e ajustes para celular
