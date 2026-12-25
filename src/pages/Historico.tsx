import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, History } from 'lucide-react'
import { Link } from 'react-router'
import { feitas, formatar, formatarData, volume } from '../calculos.ts'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { db } from '../db.ts'

export default function Historico() {
  const sessoes = useLiveQuery(() => db.sessoes.where('fim').above(0).toArray())

  if (!sessoes) return <Tela titulo="Histórico">{null}</Tela>
  if (!sessoes.length) {
    return (
      <Tela titulo="Histórico">
        <TelaVazia Icone={History} titulo="Nenhum treino feito" texto="Cada sessão que você concluir vai aparecer aqui, com a data." />
      </Tela>
    )
  }

  return (
    <Tela titulo="Histórico">
      <ul className="mt-5 divide-y divide-borda rounded-2xl bg-superficie">
        {sessoes
          .sort((a, b) => b.inicio - a.inicio)
          .map((sessao) => {
            const series = sessao.itens.flatMap((i) => feitas(i.series))
            return (
              <li key={sessao.id}>
                <Link to={`/historico/${sessao.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-borda">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium wrap-break-word">{sessao.treinoNome}</span>
                    <span className="block text-sm text-suave tabular-nums">
                      {formatarData(sessao.inicio)} · {series.length} {series.length === 1 ? 'série' : 'séries'} · {formatar(volume(series))} kg
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-suave" />
                </Link>
              </li>
            )
          })}
      </ul>
    </Tela>
  )
}
