import type { Treino } from '../db.ts'
import { datasDaSemana, DIAS, hoje } from '../semana.ts'

// Os sete dias da semana atual, de segunda a domingo. O ponto marca os dias com treino.
type Props = { treinos: Treino[]; dia: number | 'todos'; aoEscolher: (dia: number) => void }

export default function FaixaDaSemana({ treinos, dia, aoEscolher }: Props) {
  const datas = datasDaSemana()
  return (
    <div role="group" aria-label="Dia da semana" className="mt-4 grid shrink-0 grid-cols-7 gap-1">
      {DIAS.map((d, i) => {
        const temTreino = treinos.some((t) => t.dias?.includes(i))
        return (
          <button
            key={d.curto}
            type="button"
            aria-pressed={dia === i}
            aria-label={`${d.nome}, dia ${datas[i].getDate()}${i === hoje() ? ', hoje' : ''}${temTreino ? ', com treino' : ''}`}
            aria-current={i === hoje() ? 'date' : undefined}
            onClick={() => aoEscolher(i)}
            className="flex h-16 flex-col items-center justify-center rounded-xl border-2 border-transparent bg-superficie text-sm aria-[current=date]:border-destaque-claro aria-pressed:bg-destaque aria-pressed:font-semibold aria-pressed:text-white"
          >
            {d.curto}
            <span className="text-base tabular-nums">{datas[i].getDate()}</span>
            <span aria-hidden="true" className={`size-1.5 rounded-full ${temTreino ? 'bg-current' : ''}`} />
          </button>
        )
      })}
    </div>
  )
}
