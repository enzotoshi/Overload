import { useLiveQuery } from 'dexie-react-hooks'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatar, lerNumero } from '../calculos.ts'
import Tela from '../components/Tela.tsx'
import { db, type Peso, type Treino } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'
import { chaveDaSemana, datasDaSemana, DIAS, hoje, trocarDia } from '../semana.ts'

const curta = (semana: string) => new Date(`${semana}T00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })

export default function Semana() {
  const dados = useLiveQuery(async () => ({
    treinos: await db.treinos.orderBy('nome').toArray(),
    pesos: await db.pesos.orderBy('semana').toArray(),
  }))

  return (
    <Tela titulo="Semana">
      {dados && (
        <>
          <Pesos pesos={dados.pesos} />
          <Plano treinos={dados.treinos} />
        </>
      )}
    </Tela>
  )
}

// Um peso por semana: registrar de novo na mesma semana corrige o valor.
function Pesos({ pesos }: { pesos: Peso[] }) {
  const semana = chaveDaSemana()
  const atual = pesos.find((p) => p.semana === semana)
  const [texto, setTexto] = useState(atual ? formatar(atual.kg) : '')
  const [aviso, setAviso] = useState('')

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    const kg = lerNumero(texto)
    if (kg === null || kg < 20 || kg > 400) return setAviso('Digite o peso em kg, como 72,5.')
    try {
      await db.pesos.put({ semana, kg })
      setAviso('Peso salvo.')
    } catch {
      setAviso('Não foi possível salvar. Tente de novo.')
    }
  }

  async function apagar(chave: string) {
    await db.pesos.delete(chave)
    if (chave === semana) setTexto('')
    setAviso('')
  }

  const pontos = pesos.map((p) => ({ data: curta(p.semana), kg: p.kg }))

  return (
    <section className="mt-5 shrink-0">
      <h2 className="font-semibold">Peso desta semana</h2>
      <form onSubmit={salvar} className="mt-2 flex gap-2">
        <input
          aria-label="Peso em kg"
          className={`${campo} min-w-0 flex-1 text-center tabular-nums`}
          inputMode="decimal"
          placeholder="kg"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setAviso('')
          }}
        />
        <button type="submit" className={botaoPrincipal}>
          Salvar
        </button>
      </form>
      <p role="status" className="mt-2 min-h-6 text-sm text-suave">
        {aviso}
      </p>

      {pontos.length > 1 && (
        <div className="h-40 rounded-2xl bg-superficie py-3 pr-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={pontos} margin={{ top: 4, right: 4, bottom: 0, left: -12 }}>
              <CartesianGrid stroke="var(--color-borda)" vertical={false} />
              <XAxis dataKey="data" stroke="var(--color-suave)" fontSize={12} tickLine={false} />
              <YAxis tickFormatter={formatar} stroke="var(--color-suave)" fontSize={12} tickLine={false} domain={['auto', 'auto']} />
              <Tooltip
                contentStyle={{ background: 'var(--color-fundo)', border: '1px solid var(--color-borda)', borderRadius: 12 }}
                formatter={(valor) => [`${formatar(Number(valor))} kg`, 'Peso']}
              />
              <Line dataKey="kg" stroke="var(--color-destaque-claro)" strokeWidth={2.5} dot={{ r: 4, fill: 'var(--color-destaque-claro)' }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {pesos.length > 0 && (
        <ul className="mt-2 divide-y divide-borda rounded-2xl bg-superficie">
          {pesos
            .map((p, i) => ({ ...p, diferenca: i ? p.kg - pesos[i - 1].kg : null }))
            .reverse()
            .slice(0, 8)
            .map((p) => (
              <li key={p.semana} className="flex items-center gap-2 py-1 pr-1 pl-4 tabular-nums">
                <span className="flex-1 text-suave">Semana de {curta(p.semana)}</span>
                <span className="font-semibold">{formatar(p.kg)} kg</span>
                <span className="w-12 text-right text-sm text-suave">{p.diferenca ? `${p.diferenca > 0 ? '+' : ''}${formatar(p.diferenca)}` : ''}</span>
                <button type="button" onClick={() => apagar(p.semana)} aria-label={`Apagar peso da semana de ${curta(p.semana)}`} className="flex size-11 items-center justify-center rounded-full text-suave active:bg-borda">
                  <Trash2 aria-hidden="true" size={18} />
                </button>
              </li>
            ))}
        </ul>
      )}
    </section>
  )
}

function Plano({ treinos }: { treinos: Treino[] }) {
  const datas = datasDaSemana()
  const [erro, setErro] = useState('')

  async function trocar(dia: number, valor: string) {
    try {
      await db.treinos.bulkPut(trocarDia(treinos, dia, valor ? Number(valor) : null))
      setErro('')
    } catch {
      setErro('Não foi possível trocar. Tente de novo.')
    }
  }

  return (
    <section className="mt-6 shrink-0">
      <h2 className="font-semibold">Treino de cada dia</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {DIAS.map((d, i) => {
          const doDia = treinos.filter((t) => t.dias?.includes(i))
          const unico = doDia.length === 1 ? doDia[0] : undefined
          return (
            <li key={d.curto} className="flex items-center gap-2">
              <span className={`w-12 shrink-0 text-center text-sm tabular-nums ${i === hoje() ? 'font-semibold text-destaque-claro' : 'text-suave'}`}>
                {d.curto}
                <br />
                {datas[i].getDate()}
              </span>
              <select
                aria-label={`Treino de ${d.nome}`}
                className={`${campo} min-w-0 flex-1`}
                value={unico ? String(unico.id) : doDia.length ? 'varios' : ''}
                onChange={(e) => trocar(i, e.target.value)}
              >
                <option value="">Descanso</option>
                {doDia.length > 1 && (
                  <option value="varios" disabled>
                    {doDia.map((t) => t.nome).join(' + ')}
                  </option>
                )}
                {treinos.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                    {t.dias?.length && !t.dias.includes(i) ? ` (${t.dias.map((x) => DIAS[x].curto).join(', ')})` : ''}
                  </option>
                ))}
              </select>
              <Link
                to={unico ? `/treinos/${unico.id}` : `/treinos/novo?dia=${i}`}
                aria-label={unico ? `Editar ${unico.nome}` : `Montar treino novo de ${d.nome}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-superficie active:bg-borda"
              >
                {unico ? <Pencil aria-hidden="true" size={18} /> : <Plus aria-hidden="true" size={20} />}
              </Link>
            </li>
          )
        })}
      </ul>
      {erro && (
        <p role="alert" className="mt-2 text-erro">
          {erro}
        </p>
      )}
    </section>
  )
}
