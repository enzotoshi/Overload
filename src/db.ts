import Dexie, { type EntityTable } from 'dexie'

export const GRUPOS = [
  'Peito',
  'Costas',
  'Ombros',
  'Bíceps',
  'Tríceps',
  'Pernas',
  'Glúteos',
  'Abdômen',
  'Cardio',
  'Outro',
] as const

export type GrupoMuscular = (typeof GRUPOS)[number]

// O "molde" de um exercício. O TypeScript avisa se faltar algum campo.
export type Exercicio = {
  id: number
  nome: string
  grupo: GrupoMuscular
  observacoes: string
}

// Cria (ou abre) o banco "fichafit" dentro do navegador.
export const db = new Dexie('fichafit') as Dexie & {
  exercicios: EntityTable<Exercicio, 'id'>
}

// '++id' = o banco numera cada exercício sozinho.
// Se um dia a estrutura mudar, crie a version(2) sem apagar a version(1).
db.version(1).stores({
  exercicios: '++id, nome, grupo',
})
