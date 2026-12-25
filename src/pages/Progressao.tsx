import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { cargaMaxima, formatar, historicoDoExercicio } from '../calculos.ts'
import Estatisticas from '../components/Estatisticas.tsx'
import FaixaDaSemana from '../components/FaixaDaSemana.tsx'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { db, type Treino } from '../db.ts'
import { DIAS, hoje } from '../semana.ts'

// Escolha o dia, toque no exercício e veja como ele está evoluindo.
// A escolha fica no endereço (?dia=2&ex=10), para o botão voltar funcionar.
export default function Progressao() {
  const [busca, setBusca] = useSearchParams()
  const dados = useLiveQuery(async () => ({
    treinos: await db.treinos.orderBy('nome').toArray(),
    exercicios: new Map((await db.exercicios.toArray()).map((e) => [e.id, e.nome])),
    sessoes: await db.sessoes.toArray(),
  }))

  if (!dados) return <Tela titulo="Progressão">{null}</Tela>
  const { treinos, exercicios, sessoes } = dados

  const pedido = busca.get('dia')
  const comTreino = DIAS.map((_, i) => i).filter((i) => treinos.some((t) => t.dias?.includes(i)))
  const dia = pedido && DIAS[Number(pedido)] ? Number(pedido) : comTreino.includes(hoje()) ? hoje() : (comTreino[0] ?? hoje())

  const escolhido = Number(busca.get('ex'))
  const nomeEscolhido = exercicios.get(escolhido)
  if (nomeEscolhido) {
    return (
      <Tela titulo={nomeEscolhido}>
        <Estatisticas key={escolhido} exercicioId={escolhido} />
        <Voltar texto="Voltar" />
      </Tela>
    )
  }

  const doDia = treinos.filter((t) => t.dias?.includes(dia))
  const semDia = treinos.filter((t) => !t.dias?.length)

  const lista = (treino: Treino) => (
    <section key={treino.id} className="mt-5 shrink-0">
      <h2 className="font-semibold wrap-break-word">{treino.nome}</h2>
      <ul className="mt-2 divide-y divide-borda rounded-2xl bg-superficie">
        {treino.itens.map((item, i) => {
          const nome = exercicios.get(item.exercicioId)
          if (!nome) return null
          const ultima = historicoDoExercicio(sessoes, item.exercicioId).at(-1)
          return (
            <li key={i}>
              <Link to={`?dia=${dia}&ex=${item.exercicioId}`} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-borda">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium wrap-break-word">{nome}</span>
                  <span className="block text-sm text-suave tabular-nums">
                    {ultima ? `Última carga: ${formatar(cargaMaxima(ultima.series))} kg` : 'Sem registros ainda'}
                  </span>
                </span>
                <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-suave" />
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )

  return (
    <Tela titulo="Progressão">
      <p className="mt-1 text-suave">Escolha o dia e toque no exercício.</p>
      <FaixaDaSemana treinos={treinos} dia={dia} aoEscolher={(d) => setBusca({ dia: String(d) }, { replace: true })} />
      {doDia.map(lista)}
      {doDia.length === 0 && <p className="mt-6 text-center text-suave">Nenhum treino montado para {DIAS[dia].nome}.</p>}
      {semDia.length > 0 && (
        <>
          <p className="mt-6 text-sm text-suave">Treinos sem dia marcado</p>
          {semDia.map(lista)}
        </>
      )}
    </Tela>
  )
}
