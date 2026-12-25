import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, History, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { feitas, formatar, formatarData, volume } from '../calculos.ts'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { db, type Hiit, type Sessao } from '../db.ts'
import { relogio } from '../hiit.ts'

export default function Historico() {
  const dados = useLiveQuery(async () => ({
    sessoes: await db.sessoes.where('fim').above(0).toArray(),
    tiros: await db.hiit.toArray(),
  }))
  const [apagando, setApagando] = useState(0)

  if (!dados) return <Tela titulo="Histórico">{null}</Tela>
  const itens = [...dados.sessoes, ...dados.tiros].sort((a, b) => b.inicio - a.inicio)

  if (!itens.length) {
    return (
      <Tela titulo="Histórico">
        <TelaVazia Icone={History} titulo="Nenhum treino feito" texto="Cada treino e HIIT que você concluir vai aparecer aqui, com a data." />
      </Tela>
    )
  }

  const musculacao = (sessao: Sessao) => {
    const series = sessao.itens.flatMap((i) => feitas(i.series))
    return (
      <li key={`s${sessao.id}`}>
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
  }

  const hiit = (h: Hiit) => (
    <li key={`h${h.id}`} className="flex min-h-16 items-center gap-2 py-2 pr-2 pl-4">
      <span className="min-w-0 flex-1">
        <span className="block font-medium">HIIT · {h.aparelho}</span>
        <span className="block text-sm text-suave tabular-nums">
          {formatarData(h.inicio)} · {relogio(h.duracao)} · {h.rodadas} {h.rodadas === 1 ? 'tiro' : 'tiros'} de {h.forte}s
        </span>
      </span>
      {apagando === h.id ? (
        <button type="button" onClick={() => db.hiit.delete(h.id)} className="min-h-11 rounded-full bg-erro px-4 font-semibold text-fundo">
          Apagar
        </button>
      ) : (
        <button type="button" onClick={() => setApagando(h.id)} aria-label={`Apagar HIIT de ${formatarData(h.inicio)}`} className="flex size-11 items-center justify-center rounded-full text-suave active:bg-borda">
          <Trash2 aria-hidden="true" size={20} />
        </button>
      )}
    </li>
  )

  return (
    <Tela titulo="Histórico">
      <ul className="mt-5 divide-y divide-borda rounded-2xl bg-superficie">{itens.map((item) => ('aparelho' in item ? hiit(item) : musculacao(item)))}</ul>
    </Tela>
  )
}
