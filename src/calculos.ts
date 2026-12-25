// Contas do app, separadas das telas para poderem ser testadas.
import type { SerieSalva, Sessao } from './db.ts'

export type Serie = { carga: number; reps: number }
export type Registro = { data: number; series: Serie[] }

// Só conta a série que tem repetições. Carga vazia = peso do corpo (0 kg).
export const feitas = (series: SerieSalva[]): Serie[] =>
  series.flatMap((s) => (s.reps && s.reps > 0 ? [{ carga: s.carga ?? 0, reps: s.reps }] : []))

export const cargaMaxima = (series: Serie[]) => Math.max(0, ...series.map((s) => s.carga))
export const totalDeReps = (series: Serie[]) => series.reduce((soma, s) => soma + s.reps, 0)
export const volume = (series: Serie[]) => series.reduce((soma, s) => soma + s.carga * s.reps, 0)

// 1RM estimado (fórmula de Epley). Acima de 12 repetições a conta erra muito.
export function umRM({ carga, reps }: Serie) {
  if (carga <= 0 || reps > 12) return 0
  return reps === 1 ? carga : carga * (1 + reps / 30)
}

export const bateuTopo = (series: Serie[], planejadas: number, max: number) =>
  series.length >= planejadas && series.length > 0 && series.every((s) => s.reps >= max)

// Próxima carga sugerida, ou null se ainda não é hora de subir.
export function sugestaoDeCarga(series: Serie[], planejadas: number, max: number, incremento: number) {
  if (!bateuTopo(series, planejadas, max) || incremento <= 0) return null
  return cargaMaxima(series) + incremento
}

// Tudo o que já foi feito de um exercício, do mais antigo ao mais novo.
export function historicoDoExercicio(sessoes: Sessao[], exercicioId: number): Registro[] {
  return sessoes
    .filter((s) => s.fim > 0)
    .sort((a, b) => a.inicio - b.inicio)
    .flatMap((sessao) => {
      const series = sessao.itens.filter((i) => i.exercicioId === exercicioId).flatMap((i) => feitas(i.series))
      return series.length ? [{ data: sessao.inicio, series }] : []
    })
}

// A semana começa na segunda-feira, à meia-noite.
export function inicioDaSemana(data: number, semanasAtras = 0) {
  const d = new Date(data)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) - 7 * semanasAtras)
  return d.getTime()
}

export function resumoDaSemana(registros: Registro[], agora: number, semanasAtras = 0) {
  const de = inicioDaSemana(agora, semanasAtras)
  const ate = inicioDaSemana(agora, semanasAtras - 1)
  const series = registros.filter((r) => r.data >= de && r.data < ate).flatMap((r) => r.series)
  if (!series.length) return null
  return { carga: cargaMaxima(series), reps: totalDeReps(series), volume: volume(series) }
}

export type Tendencia = 'progrediu' | 'manteve' | 'regrediu'

export function tendencia(atual: number, anterior: number): Tendencia {
  if (Math.abs(atual - anterior) < 0.001) return 'manteve'
  return atual > anterior ? 'progrediu' : 'regrediu'
}

export function recordes(registros: Registro[]) {
  const series = registros.flatMap((r) => r.series)
  const repsPorCarga = new Map<number, number>()
  for (const s of series) repsPorCarga.set(s.carga, Math.max(s.reps, repsPorCarga.get(s.carga) ?? 0))

  return {
    maiorCarga: cargaMaxima(series),
    umRM: Math.max(0, ...series.map(umRM)),
    // as 5 maiores cargas, com o recorde de repetições em cada uma
    porCarga: [...repsPorCarga].sort((a, b) => b[0] - a[0]).slice(0, 5),
  }
}

// Aceita "22,5" e "22.5". Vazio ou inválido vira null.
export function lerNumero(texto: string) {
  const numero = Number(texto.trim().replace(',', '.'))
  return texto.trim() && Number.isFinite(numero) && numero >= 0 ? numero : null
}

export const formatar = (numero: number) => numero.toLocaleString('pt-BR', { maximumFractionDigits: 1 })

export const formatarData = (data: number) =>
  new Date(data).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric' })
