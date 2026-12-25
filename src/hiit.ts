// Contas do HIIT (treino de tiros), separadas da tela para poderem ser testadas.
export const APARELHOS = ['Esteira', 'Bicicleta', 'Elíptico'] as const
export type Aparelho = (typeof APARELHOS)[number]

// Tempos em segundos.
export type Config = { aquecimento: number; forte: number; leve: number; rodadas: number; volta: number }

export const PROTOCOLOS: { nome: string; config: Config }[] = [
  { nome: 'Iniciante', config: { aquecimento: 300, forte: 30, leve: 90, rodadas: 6, volta: 300 } },
  { nome: 'Intermediário', config: { aquecimento: 300, forte: 30, leve: 30, rodadas: 10, volta: 300 } },
  { nome: 'Avançado', config: { aquecimento: 300, forte: 60, leve: 60, rodadas: 10, volta: 300 } },
  { nome: 'Tabata', config: { aquecimento: 300, forte: 20, leve: 10, rodadas: 8, volta: 300 } },
]

export type Tipo = 'aquecimento' | 'forte' | 'leve' | 'volta'
export type Fase = { tipo: Tipo; segundos: number; rodada: number }

export function montarFases(c: Config): Fase[] {
  const rodadas = Array.from({ length: c.rodadas }, (_, i): Fase[] => [
    { tipo: 'forte', segundos: c.forte, rodada: i + 1 },
    { tipo: 'leve', segundos: c.leve, rodada: i + 1 },
  ]).flat()
  return [
    { tipo: 'aquecimento' as const, segundos: c.aquecimento, rodada: 0 },
    ...rodadas,
    { tipo: 'volta' as const, segundos: c.volta, rodada: c.rodadas },
  ].filter((f) => f.segundos > 0)
}

export const duracaoTotal = (fases: Fase[]) => fases.reduce((soma, f) => soma + f.segundos, 0)

// Em que fase estamos depois de "decorrido" segundos? null = acabou.
export function faseEm(fases: Fase[], decorrido: number) {
  let fim = 0
  for (const [indice, fase] of fases.entries()) {
    fim += fase.segundos
    if (decorrido < fim) return { indice, fase, resta: Math.ceil(fim - decorrido) }
  }
  return null
}

// Quantos tiros fortes já foram completados.
export function tirosFeitos(fases: Fase[], decorrido: number) {
  let fim = 0
  let feitos = 0
  for (const fase of fases) {
    fim += fase.segundos
    if (fase.tipo === 'forte' && decorrido >= fim) feitos++
  }
  return feitos
}

export const relogio = (segundos: number) =>
  `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`
