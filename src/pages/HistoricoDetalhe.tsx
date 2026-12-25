import { useLiveQuery } from 'dexie-react-hooks'
import { Link, useParams } from 'react-router'
import { feitas, formatar, formatarData, volume } from '../calculos.ts'
import Tela from '../components/Tela.tsx'
import { db } from '../db.ts'
import { botaoPrincipal } from '../estilos.ts'

export default function HistoricoDetalhe() {
  const { id } = useParams()
  const sessao = useLiveQuery(async () => (await db.sessoes.get(Number(id))) ?? null, [id])

  if (sessao === undefined) return null
  if (!sessao) {
    return (
      <Tela titulo="Sessão não encontrada">
        <Link to="/historico" className={`${botaoPrincipal} mt-6`}>
          Ver histórico
        </Link>
      </Tela>
    )
  }

  const todas = sessao.itens.flatMap((i) => feitas(i.series))
  const minutos = Math.round((sessao.fim - sessao.inicio) / 60000)

  return (
    <Tela titulo={sessao.treinoNome}>
      <p className="mt-1 text-suave tabular-nums">
        {formatarData(sessao.inicio)} · {minutos} min · volume {formatar(volume(todas))} kg
      </p>

      {sessao.itens.map((item, i) => {
        const series = feitas(item.series)
        return (
          <section key={i} className="mt-4 rounded-2xl bg-superficie p-4">
            <h2 className="font-semibold wrap-break-word">{item.nome}</h2>
            {series.length ? (
              <ol className="mt-1 text-suave tabular-nums">
                {series.map((s, n) => (
                  <li key={n}>
                    {n + 1}. {formatar(s.carga)} kg × {s.reps}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-suave">Não feito</p>
            )}
          </section>
        )
      })}

      <Link to={`/sessao/${sessao.id}`} className="mt-6 flex min-h-12 shrink-0 items-center justify-center rounded-full bg-superficie active:bg-borda">
        Editar ou apagar
      </Link>
      <Link to="/historico" className="mt-2 flex min-h-12 shrink-0 items-center justify-center rounded-full text-suave active:bg-borda">
        Voltar ao histórico
      </Link>
    </Tela>
  )
}
