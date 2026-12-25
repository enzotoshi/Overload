import { useLiveQuery } from 'dexie-react-hooks'
import { ClipboardList, Pencil, Play, Plus, User } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { db, type Treino } from '../db.ts'
import { botaoPrincipal } from '../estilos.ts'
import { datasDaSemana, DIAS, hoje } from '../semana.ts'
import { lerPerfil } from '../perfil.ts'
import { iniciarSessao } from '../sessoes.ts'

export default function Treinos() {
  const navigate = useNavigate()
  // o dia fica no endereço (/?dia=2), para continuar escolhido ao voltar
  const [busca, setBusca] = useSearchParams()
  const escolha = busca.get('dia')
  const setEscolha = (d: number | 'todos') => setBusca({ dia: String(d) }, { replace: true })
  const { foto } = lerPerfil()
  const dados = useLiveQuery(async () => ({
    treinos: await db.treinos.orderBy('nome').toArray(),
    aberta: await db.sessoes.where('fim').equals(0).first(),
    nomes: new Map((await db.exercicios.toArray()).map((e) => [e.id, e.nome])),
  }))

  if (!dados) return <Tela titulo="Treinos">{null}</Tela>
  const { treinos, aberta, nomes } = dados

  // Abre no dia de hoje, se a semana já tiver sido montada.
  const dia: number | 'todos' =
    escolha === 'todos' ? 'todos' : escolha && DIAS[Number(escolha)] ? Number(escolha) : treinos.some((t) => t.dias?.length) ? hoje() : 'todos'
  const visiveis = dia === 'todos' ? treinos : treinos.filter((t) => t.dias?.includes(dia))
  // cada treino é de um dia só: aqui entram os que ainda não têm dia
  const outros = dia === 'todos' ? [] : treinos.filter((t) => !t.dias?.length)

  const datas = datasDaSemana()
  const colocar = (treino: Treino, d: number) => db.treinos.update(treino.id, { dias: [d] })
  const tirar = (treino: Treino, d: number) => db.treinos.update(treino.id, { dias: (treino.dias ?? []).filter((x) => x !== d) })

  async function iniciar(treino: Treino) {
    navigate(`/sessao/${await iniciarSessao(treino)}`)
  }

  const novo = (
    <Link to={dia === 'todos' ? '/treinos/novo' : `/treinos/novo?dia=${dia}`} className={botaoPrincipal}>
      <Plus aria-hidden="true" size={20} />
      {dia === 'todos' ? 'Novo treino' : `Montar treino de ${DIAS[dia].nome}`}
    </Link>
  )

  return (
    <>
      <header className="flex shrink-0 items-center gap-3">
        <Link to="/perfil" aria-label="Perfil" className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-superficie active:bg-borda">
          {foto ? <img src={foto} alt="" className="size-full object-cover" /> : <User aria-hidden="true" size={22} />}
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Treinos</h1>
          <p className="text-sm text-suave">Hoje: {datas[hoje()].toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        </div>
        <button
          type="button"
          aria-pressed={dia === 'todos'}
          onClick={() => setEscolha('todos')}
          className="h-11 rounded-full bg-superficie px-4 text-sm aria-pressed:bg-destaque aria-pressed:font-semibold aria-pressed:text-white"
        >
          Todos
        </button>
      </header>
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
              onClick={() => setEscolha(i)}
              className="flex h-16 flex-col items-center justify-center rounded-xl border-2 border-transparent bg-superficie text-sm aria-[current=date]:border-destaque-claro aria-pressed:bg-destaque aria-pressed:font-semibold aria-pressed:text-white"
            >
              {d.curto}
              <span className="text-base tabular-nums">{datas[i].getDate()}</span>
              <span aria-hidden="true" className={`size-1.5 rounded-full ${temTreino ? 'bg-current' : ''}`} />
            </button>
          )
        })}
      </div>

      {aberta && (
        <Link to={`/sessao/${aberta.id}`} className={`${botaoPrincipal} mt-5 shrink-0`}>
          <Play aria-hidden="true" size={20} />
          Continuar {aberta.treinoNome}
        </Link>
      )}

      {treinos.length === 0 ? (
        <TelaVazia Icone={ClipboardList} titulo="Nenhum treino ainda" texto="Monte o Treino A com os exercícios da biblioteca.">
          {novo}
        </TelaVazia>
      ) : (
        <>
          <ul className="mt-5 flex flex-col gap-3">
            {visiveis.map((treino) => (
              <li key={treino.id} className="rounded-2xl bg-superficie p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold wrap-break-word">{treino.nome}</h2>
                    <p className="line-clamp-2 text-sm text-suave">
                      {treino.itens.map((i) => nomes.get(i.exercicioId)).filter(Boolean).join(', ') || 'Sem exercícios'}
                    </p>
                    {dia === 'todos' && Boolean(treino.dias?.length) && (
                      <p className="mt-1 text-sm text-destaque-claro">{treino.dias?.map((d) => DIAS[d]?.curto).join(', ')}</p>
                    )}
                  </div>
                  <Link
                    to={`/treinos/${treino.id}`}
                    aria-label={`Editar ${treino.nome}`}
                    className="flex size-11 shrink-0 items-center justify-center rounded-full active:bg-borda"
                  >
                    <Pencil aria-hidden="true" size={20} />
                  </Link>
                </div>
                <button
                  type="button"
                  onClick={() => iniciar(treino)}
                  disabled={Boolean(aberta) || treino.itens.length === 0}
                  className={`${botaoPrincipal} mt-3 w-full disabled:opacity-40`}
                >
                  <Play aria-hidden="true" size={20} />
                  Iniciar
                </button>
                {dia !== 'todos' && (
                  <button type="button" onClick={() => tirar(treino, dia)} className="mt-2 min-h-11 w-full rounded-full text-sm text-suave active:bg-borda">
                    Tirar de {DIAS[dia].nome}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {dia !== 'todos' && visiveis.length === 0 && <p className="mt-5 text-center text-suave">Nada montado para {DIAS[dia].nome} ainda.</p>}
          <div className="mt-5 flex shrink-0 justify-center">{novo}</div>
          {dia !== 'todos' && outros.length > 0 && (
            <>
              <h2 className="mt-6 font-semibold">Usar um treino sem dia</h2>
              <ul className="mt-2 flex flex-col gap-2">
                {outros.map((treino) => (
                  <li key={treino.id}>
                    <button
                      type="button"
                      onClick={() => colocar(treino, dia)}
                      className="flex min-h-12 w-full items-center gap-2 rounded-xl border border-borda px-4 py-2 text-left active:bg-borda"
                    >
                      <Plus aria-hidden="true" size={18} className="shrink-0" />
                      <span className="min-w-0 wrap-break-word">{treino.nome}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </>
  )
}
