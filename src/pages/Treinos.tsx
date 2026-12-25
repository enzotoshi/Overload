import { useLiveQuery } from 'dexie-react-hooks'
import { ClipboardList, Pencil, Play, Plus } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { db, type Treino } from '../db.ts'
import { botaoPrincipal } from '../estilos.ts'
import { iniciarSessao } from '../sessoes.ts'

export default function Treinos() {
  const navigate = useNavigate()
  const dados = useLiveQuery(async () => ({
    treinos: await db.treinos.orderBy('nome').toArray(),
    aberta: await db.sessoes.where('fim').equals(0).first(),
    nomes: new Map((await db.exercicios.toArray()).map((e) => [e.id, e.nome])),
  }))

  if (!dados) return <Tela titulo="Treinos">{null}</Tela>
  const { treinos, aberta, nomes } = dados

  async function iniciar(treino: Treino) {
    navigate(`/sessao/${await iniciarSessao(treino)}`)
  }

  const novo = (
    <Link to="/treinos/novo" className={botaoPrincipal}>
      <Plus aria-hidden="true" size={20} />
      Novo treino
    </Link>
  )

  return (
    <Tela titulo="Treinos">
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
            {treinos.map((treino) => (
              <li key={treino.id} className="rounded-2xl bg-superficie p-4">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-semibold wrap-break-word">{treino.nome}</h2>
                    <p className="line-clamp-2 text-sm text-suave">
                      {treino.itens.map((i) => nomes.get(i.exercicioId)).filter(Boolean).join(', ') || 'Sem exercícios'}
                    </p>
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
              </li>
            ))}
          </ul>
          <div className="mt-5 flex shrink-0 justify-center">{novo}</div>
        </>
      )}

      <Link to="/backup" className="mt-6 flex min-h-11 shrink-0 items-center justify-center text-sm text-suave underline">
        Backup dos meus dados
      </Link>
    </Tela>
  )
}
