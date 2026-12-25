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
  original?: string // nome em inglês, para pesquisar na internet
  movimento?: string // igual entre variações ("curl" com barra, halter, polia...)
}

// Imagem enviada por você. Fica em outra tabela para a lista continuar leve.
export type Imagem = {
  exercicioId: number
  arquivo: Blob
}

// Um exercício dentro de um treino planejado.
export type ItemDoTreino = {
  exercicioId: number
  series: number
  min: number // faixa de repetições
  max: number
  incremento: number // quantos kg subir ao bater o topo
}

// dias: 0 = segunda ... 6 = domingo. Treinos antigos não têm.
export type Treino = { id: number; nome: string; itens: ItemDoTreino[]; dias?: number[] }

export type SerieSalva = { carga: number | null; reps: number | null }

// O que foi feito (ou está sendo feito) em um dia.
export type ItemDaSessao = Omit<ItemDoTreino, 'series'> & {
  nome: string // cópia: o histórico continua legível se o exercício for apagado
  planejadas: number
  series: SerieSalva[]
}

export type Sessao = {
  id: number
  treinoNome: string
  inicio: number // data em milissegundos
  fim: number // 0 = ainda em andamento
  itens: ItemDaSessao[]
}

// Peso do corpo, um por semana (chave: a data da segunda-feira).
export type Peso = { semana: string; kg: number }

export type Hiit = {
  id: number
  aparelho: string
  inicio: number
  duracao: number // segundos
  rodadas: number
  forte: number
  leve: number
}

type ItemDoCatalogo = Omit<Exercicio, 'id' | 'observacoes'> & { slug: string }

// Cria (ou abre) o banco "fichafit" dentro do navegador.
export const db = new Dexie('fichafit') as Dexie & {
  exercicios: EntityTable<Exercicio, 'id'>
  imagens: EntityTable<Imagem, 'exercicioId'>
  treinos: EntityTable<Treino, 'id'>
  sessoes: EntityTable<Sessao, 'id'>
  hiit: EntityTable<Hiit, 'id'>
  pesos: EntityTable<Peso, 'semana'>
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

// Versão 4: treinos planejados e sessões feitas.
db.version(4).stores({ treinos: '++id, nome', sessoes: '++id, inicio, fim' })

// Versão 5: treinos de HIIT.
db.version(5).stores({ hiit: '++id, inicio' })

// Versão 6: peso por semana.
db.version(6).stores({ pesos: 'semana' })

// Semente: ao abrir o app, copia para o banco o que falta da biblioteca
// e atualiza os nomes em português dos que já estão lá.
db.on('ready', async (banco) => {
  const catalogo = (await import('./dados/catalogo.json')).default as ItemDoCatalogo[]
  const nomes: Record<string, string> = (await import('./dados/nomes-pt.json')).default
  const { exercicios, sessoes } = banco as typeof db

  await banco.transaction('rw', exercicios, sessoes, async () => {
    const atuais = new Map((await exercicios.where('slug').above('').toArray()).map((e) => [e.slug, e]))
    const novos: Omit<Exercicio, 'id'>[] = []
    const renomeados = new Map<number, { de: string; para: string }>()
    const mudados: Exercicio[] = []

    for (const item of catalogo) {
      const nome = nomes[item.slug] ?? item.nome
      const atual = atuais.get(item.slug)
      if (!atual) novos.push({ ...item, nome, original: item.nome, observacoes: '' })
      else if (atual.nome !== nome || atual.original !== item.nome) {
        renomeados.set(atual.id, { de: atual.nome, para: nome })
        mudados.push({ ...atual, nome, original: item.nome })
      }
    }

    await exercicios.bulkAdd(novos as Exercicio[])
    if (!mudados.length) return
    await exercicios.bulkPut(mudados)
    // o histórico guarda uma cópia do nome: traduz também
    await sessoes.toCollection().modify((sessao) => {
      for (const item of sessao.itens) {
        const troca = renomeados.get(item.exercicioId)
        if (troca && item.nome === troca.de) item.nome = troca.para
      }
    })
  })
})
