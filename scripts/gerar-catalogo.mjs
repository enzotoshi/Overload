// Gera src/dados/catalogo.json. Rode com: npm run catalogo
import { writeFileSync } from 'node:fs'
import { EXTRAS } from './extras.mjs'

// Textos em domínio público (Unlicense). As imagens dessa base NÃO são usadas.
// O código depois de "free-exercise-db/" fixa a versão baixada.
const URL_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/a304abf2afcf2d2e89db658431f2a1ae52b5ebf1/dist/exercises.json'

const GRUPO_POR_MUSCULO = {
  chest: 'Peito',
  lats: 'Costas',
  'middle back': 'Costas',
  'lower back': 'Costas',
  traps: 'Trapézio',
  shoulders: 'Ombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  forearms: 'Antebraço',
  quadriceps: 'Pernas',
  hamstrings: 'Pernas',
  adductors: 'Pernas',
  abductors: 'Pernas',
  calves: 'Panturrilhas',
  glutes: 'Glúteos',
  abdominals: 'Abdômen',
  neck: 'Outro',
}

const EQUIPAMENTO = {
  barbell: 'Barra',
  'e-z curl bar': 'Barra',
  dumbbell: 'Halter',
  cable: 'Polia',
  machine: 'Máquina',
  'body only': 'Peso corporal',
  bands: 'Elástico',
  kettlebells: 'Kettlebell',
}

const PREFIXO = {
  Barra: 'Barbell',
  Halter: 'Dumbbell',
  Polia: 'Cable',
  'Máquina': 'Machine',
  Smith: 'Smith Machine',
  'Peso corporal': '',
  'Elástico': 'Band',
  Kettlebell: 'Kettlebell',
}

const simplificar = (texto) => texto.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// "Barbell Curl" e "Cable Curl" têm o mesmo movimento: "curl".
const movimentoDe = (nome) =>
  simplificar(nome)
    .replace(/\b(smith machine|smith|barbell|dumbbells?|cable|machine|kettlebells?|bands?|ez bar|e z bar)\b/g, ' ')
    .replace(/\b(with|using)( a)?\s*$/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

const resposta = await fetch(URL_BASE)
if (!resposta.ok) throw new Error(`Falha ao baixar a base: ${resposta.status}`)
const base = await resposta.json()

const catalogo = new Map() // a chave é o "slug", o nome sem acentos e símbolos

function adicionar(nome, grupo, equipamento) {
  const slug = simplificar(nome).replaceAll(' ', '-')
  if (!catalogo.has(slug)) catalogo.set(slug, { slug, nome, grupo, equipamento, movimento: movimentoDe(nome) })
}

for (const item of base) {
  const grupo = item.category === 'cardio' ? 'Cardio' : (GRUPO_POR_MUSCULO[item.primaryMuscles[0]] ?? 'Outro')
  const equipamento = /\bsmith\b/i.test(item.name) ? 'Smith' : (EQUIPAMENTO[item.equipment] ?? 'Outro')
  adicionar(item.name, grupo, equipamento)
}
const daBase = catalogo.size

for (const [grupo, movimento, equipamentos] of EXTRAS) {
  for (const equipamento of equipamentos) {
    adicionar(`${PREFIXO[equipamento]} ${movimento}`.trim(), grupo, equipamento)
  }
}

const lista = [...catalogo.values()].sort((a, b) => a.nome.localeCompare(b.nome))
writeFileSync(new URL('../src/dados/catalogo.json', import.meta.url), JSON.stringify(lista, null, 1) + '\n')
console.log(`${lista.length} exercícios (${daBase} da base + ${lista.length - daBase} extras)`)
