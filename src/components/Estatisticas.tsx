import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ArrowDown, ArrowUp, Equal } from 'lucide-react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { cargaMaxima, formatar, historicoDoExercicio, recordes, resumoDaSemana, tendencia, totalDeReps } from '../calculos.ts'
import { db } from '../db.ts'

const MEDIDAS = [
  { chave: 'carga', rotulo: 'Carga máxima', unidade: ' kg' },
  { chave: 'reps', rotulo: 'Total de repetições', unidade: '' },
  { chave: 'volume', rotulo: 'Volume (carga × reps)', unidade: ' kg' },
] as const

const SINAIS = {
  progrediu: { Icone: ArrowUp, cor: 'text-sucesso' },
  manteve: { Icone: Equal, cor: 'text-suave' },
  regrediu: { Icone: ArrowDown, cor: 'text-erro' },
}

export default function Estatisticas({ exercicioId }: { exercicioId: number }) {
  const registros = useLiveQuery(async () => historicoDoExercicio(await db.sessoes.toArray(), exercicioId), [exercicioId])

  const [agora] = useState(() => Date.now())

  if (!registros) return null
  if (!registros.length) {
    return <p className="py-12 text-center text-suave">Ainda não há registros deste exercício. Conclua um treino com ele para ver os números.</p>
  }


  const atual = resumoDaSemana(registros, agora)
  const anterior = resumoDaSemana(registros, agora, 1)
  const { maiorCarga, umRM, porCarga } = recordes(registros)
  const pontos = registros.map((r) => ({
    data: new Date(r.data).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    carga: cargaMaxima(r.series),
    reps: totalDeReps(r.series),
  }))

  return (
    <>
      <section className="mt-5">
        <h2 className="font-semibold">Esta semana × semana passada</h2>
        <p className="text-sm text-suave">De segunda a domingo. A semana atual ainda está em andamento.</p>
        <ul className="mt-2 divide-y divide-borda rounded-2xl bg-superficie">
          {MEDIDAS.map(({ chave, rotulo, unidade }) => {
            const resultado = atual && anterior ? tendencia(atual[chave], anterior[chave]) : null
            const sinal = resultado && SINAIS[resultado]
            return (
              <li key={chave} className="p-4">
                <p className="text-sm text-suave">{rotulo}</p>
                <p className="text-xl font-semibold tabular-nums">{atual ? formatar(atual[chave]) + unidade : 'Sem treino ainda'}</p>
                <p className="text-sm text-suave tabular-nums">Semana passada: {anterior ? formatar(anterior[chave]) + unidade : 'sem treino'}</p>
                {sinal && (
                  <p className={`mt-1 flex items-center gap-1 font-medium ${sinal.cor}`}>
                    <sinal.Icone aria-hidden="true" size={18} />
                    {resultado}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <Grafico titulo="Carga máxima (kg)" pontos={pontos} chave="carga" />
      <Grafico titulo="Total de repetições" pontos={pontos} chave="reps" />

      <section className="mt-6">
        <h2 className="font-semibold">Recordes pessoais</h2>
        <div className="mt-2 rounded-2xl bg-superficie p-4 tabular-nums">
          <p>Maior carga: {formatar(maiorCarga)} kg</p>
          <p>1RM estimado: {umRM ? `${formatar(umRM)} kg` : 'precisa de uma série com carga e até 12 reps'}</p>
          <h3 className="mt-3 text-sm text-suave">Mais repetições por carga</h3>
          <ul>
            {porCarga.map(([carga, reps]) => (
              <li key={carga}>
                {formatar(carga)} kg: {reps} reps
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}

type PropsDoGrafico = { titulo: string; pontos: { data: string; carga: number; reps: number }[]; chave: 'carga' | 'reps' }

function Grafico({ titulo, pontos, chave }: PropsDoGrafico) {
  return (
    <section className="mt-6 shrink-0">
      <h2 className="font-semibold">{titulo}</h2>
      <div className="mt-2 h-48 rounded-2xl bg-superficie py-3 pr-3">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={pontos} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
            <CartesianGrid stroke="var(--color-borda)" vertical={false} />
            <XAxis dataKey="data" stroke="var(--color-suave)" fontSize={12} tickLine={false} />
            <YAxis tickFormatter={formatar} stroke="var(--color-suave)" fontSize={12} tickLine={false} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: 'var(--color-fundo)', border: '1px solid var(--color-borda)', borderRadius: 12 }}
              formatter={(valor) => [formatar(Number(valor)), titulo]}
            />
            <Line dataKey={chave} stroke="var(--color-destaque-claro)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--color-destaque-claro)' }} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
