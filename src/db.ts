import Dexie, { type EntityTable } from 'dexie'

export const GRUPOS = [
  'Peito',
  'Costas',
  'Trapézio',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Antebraço',
  'Pernas',
  'Glúteos',
  'Panturrilhas',
  'Abdômen',
  'Cardio',
  'Outro',
] as const

export const EQUIPAMENTOS = [
  'Barra',
  'Halter',
  'Polia',
  'Máquina',
  'Smith',
  'Peso corporal',
  'Elástico',
  'Kettlebell',
  'Outro',
] as const

export type GrupoMuscular = (typeof GRUPOS)[number]
export type Equipamento = (typeof EQUIPAMENTOS)[number]

// O "molde" de um exercício. O TypeScript avisa se faltar algum campo.
export type Exercicio = {
  id: number
  nome: string
  grupo: GrupoMuscular
  equipamento: Equipamento
  observacoes: string
  slug?: string // só os da biblioteca têm; os criados por você, não
  movimento?: string // igual entre variações ("curl" com barra, halter, polia...)
}

// Imagem enviada por você. Fica em outra tabela para a lista continuar leve.
export type Imagem = {
  exercicioId: number
  arquivo: Blob
}

type ItemDoCatalogo = Omit<Exercicio, 'id' | 'observacoes'> & { slug: string }

// Cria (ou abre) o banco "fichafit" dentro do navegador.
export const db = new Dexie('fichafit') as Dexie & {
  exercicios: EntityTable<Exercicio, 'id'>
  imagens: EntityTable<Imagem, 'exercicioId'>
}

db.version(1).stores({
  exercicios: '++id, nome, grupo',
})

// Migração: a versão 2 ganha "slug" (sem repetir: &) e "movimento".
// Os exercícios que você já tinha continuam lá.
db.version(2)
  .stores({ exercicios: '++id, nome, grupo, &slug, movimento' })
  .upgrade((tx) =>
    tx
      .table('exercicios')
      .toCollection()
      .modify((exercicio) => {
        exercicio.equipamento ??= 'Outro'
      }),
  )

// Versão 3: tabela para as suas imagens.
db.version(3).stores({ imagens: 'exercicioId' })

// Semente: ao abrir o app, copia para o banco o que ainda falta da biblioteca.
// Exercícios novos no catálogo entram sozinhos, sem mexer nos que já existem.
db.on('ready', async (banco) => {
  const catalogo = (await import('./dados/catalogo.json')).default as ItemDoCatalogo[]
  const tabela = (banco as typeof db).exercicios

  await banco.transaction('rw', tabela, async () => {
    const existentes = new Set(await tabela.orderBy('slug').keys())
    const novos = catalogo.filter((item) => !existentes.has(item.slug))
    await tabela.bulkAdd(novos.map((item) => ({ ...item, observacoes: '' })))
  })
})
