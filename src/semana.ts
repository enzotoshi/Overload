// A semana começa na segunda: 0 = segunda, 6 = domingo.
export const DIAS = [
  { curto: 'Seg', nome: 'segunda' },
  { curto: 'Ter', nome: 'terça' },
  { curto: 'Qua', nome: 'quarta' },
  { curto: 'Qui', nome: 'quinta' },
  { curto: 'Sex', nome: 'sexta' },
  { curto: 'Sáb', nome: 'sábado' },
  { curto: 'Dom', nome: 'domingo' },
]

export const hoje = (data = new Date()) => (data.getDay() + 6) % 7

// Data do calendário de cada dia da semana atual (índice 0 = segunda).
export const datasDaSemana = (agora = new Date()) =>
  DIAS.map((_, i) => new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() - hoje(agora) + i))
