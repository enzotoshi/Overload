# FichaFit

App de treino de academia para usar no celular.

## Como rodar

    npm install        # só na primeira vez
    npm run dev        # abre em http://localhost:5173
    npm test           # testa as contas do app

Para abrir no celular (mesmo Wi-Fi):

    npm run dev -- --host

Abra no celular o endereço que aparece em "Network".

## Fonte dos exercícios

Nomes e músculos vêm do [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (textos em domínio público).

## Imagens

As fotos do free-exercise-db não têm licença clara. O app não guarda cópia: carrega do projeto original.
As de `public/imagens/` são do wger.de (CC BY-SA 4.0). Onde não há foto, aparece o boneco 3D de `public/bonecos/`.

## Pastas

- `src/main.tsx`: liga o React à página
- `src/App.tsx`: rotas (qual endereço mostra qual tela)
- `src/pages/`: uma tela por arquivo
- `src/components/`: peças reutilizáveis
- `src/db.ts`: o banco de dados (IndexedDB com Dexie)
- `src/hiit.ts`: contas do cronômetro de HIIT
- `src/perfil.ts`: perfil, séries e faixa de repetições
- `src/semana.ts`: dias da semana dos treinos
- `src/dados/nomes-pt.json`: nomes dos exercícios em português
- `src/busca.ts`: busca por nome, com apelidos em português
- `src/dados/catalogo.json`: a biblioteca (gerada por `npm run catalogo`)
- `scripts/`: gera a biblioteca; para somar exercícios, edite `scripts/extras.mjs`
- `scripts/boneco3d/`: a cena 3D que gera os bonecos de `public/bonecos/`
- `src/estilos.ts`: classes de estilo repetidas
- `src/index.css`: cores e ajustes para celular
