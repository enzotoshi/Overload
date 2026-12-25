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

// A semana é identificada pela data da segunda-feira, como "2026-12-21".
export const chaveDaSemana = (agora = new Date()) => datasDaSemana(agora)[0].toLocaleDateString('sv-SE')

// Deixa no dia só o treino escolhido (ou nenhum). Devolve os treinos que mudaram.
export function trocarDia<T extends { id: number; dias?: number[] }>(treinos: T[], dia: number, escolhido: number | null): T[] {
  return treinos.flatMap((t) => {
    const tinha = t.dias?.includes(dia) ?? false
    const tera = t.id === escolhido
    if (tinha === tera) return []
    const dias = tera ? [...(t.dias ?? []), dia].sort() : (t.dias ?? []).filter((d) => d !== dia)
    return [{ ...t, dias }]
  })
}
