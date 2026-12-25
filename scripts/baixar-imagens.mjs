// Baixa as imagens dos exercícios e gera src/dados/imagens.json. Rode: npm run imagens
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1'
const PUBLICO = fileURLToPath(new URL('../public/', import.meta.url))

// Imagens com licença clara (CC BY-SA 4.0, site wger.de). Estas vão para o GitHub.
const WGER = 'https://wger.de/media/exercise-images/'
const LIVRES = {
  'dumbbell-hip-thrust': ['1642/a81ad922-caf5-47f8-99b4-640cb0717436.webp'],
  'high-knees': ['983/16245344-9957-4a24-8d61-f9939ed5f964.png'],
  'jumping-jacks': ['320/6c9124b6-3551-47a8-9c22-20141c8b9c53.png'],
  'machine-lateral-raise': ['1654/aa724a58-b3b5-4522-b278-1155416236a5.jpg'],
}

const simplificar = (texto) => texto.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const fila = [] // { url, destino }
const manifesto = {} // slug -> caminhos das imagens

const resposta = await fetch(`${BASE}/dist/exercises.json`)
if (!resposta.ok) throw new Error(`Falha ao baixar a base: ${resposta.status}`)

for (const item of await resposta.json()) {
  // Só aceita caminhos simples, para nada ser gravado fora da pasta.
  const imagens = item.images.filter((caminho) => /^[\w().',-]+\/\d+\.jpg$/.test(caminho))
  if (imagens.length === 0) continue
  const slug = simplificar(item.name).replaceAll(' ', '-')
  manifesto[slug] = imagens.map((caminho) => `imagens-locais/${caminho}`)
  for (const caminho of imagens) {
    fila.push({ url: `${BASE}/exercises/${caminho}`, destino: `imagens-locais/${caminho}` })
  }
}

for (const [slug, arquivos] of Object.entries(LIVRES)) {
  manifesto[slug] = arquivos.map((arquivo, i) => `imagens/${slug}-${i}.${arquivo.split('.').pop()}`)
  arquivos.forEach((arquivo, i) => fila.push({ url: WGER + arquivo, destino: manifesto[slug][i] }))
}

let baixadas = 0
const falhas = []

async function trabalhador() {
  for (let tarefa = fila.shift(); tarefa; tarefa = fila.shift()) {
    const destino = PUBLICO + tarefa.destino
    if (existsSync(destino)) continue // já baixada: pode rodar de novo sem repetir
    try {
      const r = await fetch(tarefa.url)
      if (!r.ok) throw new Error(String(r.status))
      await mkdir(dirname(destino), { recursive: true })
      await writeFile(destino, Buffer.from(await r.arrayBuffer()))
      baixadas++
    } catch (erro) {
      falhas.push(`${tarefa.url} (${erro.message})`)
    }
  }
}

await Promise.all(Array.from({ length: 12 }, trabalhador)) // 12 downloads ao mesmo tempo
await writeFile(new URL('../src/dados/imagens.json', import.meta.url), JSON.stringify(manifesto) + '\n')
console.log(`${Object.keys(manifesto).length} exercícios com imagem, ${baixadas} arquivos baixados, ${falhas.length} falhas`)
if (falhas.length) console.log(falhas.slice(0, 10).join('\n'))
