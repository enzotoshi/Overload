import { useLiveQuery } from 'dexie-react-hooks'
import { Minus, Plus, TrendingUp } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { feitas, formatar, formatarData, historicoDoExercicio, lerNumero, sugestaoDeCarga, type Registro } from '../calculos.ts'
import Tela from '../components/Tela.tsx'
import { db, type ItemDaSessao, type Sessao } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'

export default function SessaoAtual() {
  const { id } = useParams()
  const dados = useLiveQuery(async () => {
    const todas = await db.sessoes.toArray()
    return { sessao: todas.find((s) => s.id === Number(id)) ?? null, todas }
  }, [id])

  if (!dados) return null
  if (!dados.sessao) {
    return (
      <Tela titulo="Sessão não encontrada">
        <Link to="/" className={`${botaoPrincipal} mt-6`}>
          Voltar aos treinos
        </Link>
      </Tela>
    )
  }
  const { sessao, todas } = dados
  const anteriores = todas.filter((s) => s.id !== sessao.id && s.inicio < sessao.inicio)
  return <Registrar key={sessao.id} sessao={sessao} anteriores={anteriores} />
}

type Linha = { carga: string; reps: string }

const paraTela = (item: ItemDaSessao): Linha[] =>
  item.series.map((s) => ({ carga: s.carga === null ? '' : formatar(s.carga).replace(/\./g, ''), reps: s.reps === null ? '' : String(s.reps) }))

const paraBanco = (linhas: Linha[]) =>
  linhas.map((l) => {
    const reps = lerNumero(l.reps)
    return { carga: lerNumero(l.carga), reps: reps === null ? null : Math.round(reps) }
  })

function Registrar({ sessao, anteriores }: { sessao: Sessao; anteriores: Sessao[] }) {
  const navigate = useNavigate()
  const [series, setSeries] = useState(() => sessao.itens.map(paraTela))
  const [confirmando, setConfirmando] = useState(false)
  const [erro, setErro] = useState('')
  const emAndamento = sessao.fim === 0

  const montarItens = (atuais: Linha[][]) => sessao.itens.map((item, i) => ({ ...item, series: paraBanco(atuais[i]) }))

  // Cada mudança é gravada na hora: fechar o app no meio do treino não perde nada.
  function mudar(item: number, linhas: Linha[]) {
    const novas = series.map((s, i) => (i === item ? linhas : s))
    setSeries(novas)
    setErro('')
    db.sessoes.update(sessao.id, { itens: montarItens(novas) }).catch(() => setErro('Não foi possível salvar. Verifique o espaço do aparelho.'))
  }

  async function concluir() {
    const itens = montarItens(series)
    if (!itens.some((i) => feitas(i.series).length)) return setErro('Anote as repetições de pelo menos uma série.')
    await db.sessoes.update(sessao.id, { itens, fim: sessao.fim || Date.now() })
    navigate(`/historico/${sessao.id}`, { replace: true })
  }

  async function descartar() {
    navigate(emAndamento ? '/' : '/historico', { replace: true })
    await db.sessoes.delete(sessao.id)
  }

  return (
    <Tela titulo={sessao.treinoNome}>
      <p className="mt-1 text-suave">{formatarData(sessao.inicio)}</p>

      {sessao.itens.map((item, i) => (
        <Exercicio key={i} item={item} linhas={series[i]} ultima={historicoDoExercicio(anteriores, item.exercicioId).at(-1)} aoMudar={(l) => mudar(i, l)} />
      ))}

      {erro && (
        <p role="alert" className="mt-4 text-erro">
          {erro}
        </p>
      )}
      <button type="button" onClick={concluir} className={`${botaoPrincipal} mt-6 shrink-0`}>
        {emAndamento ? 'Concluir treino' : 'Salvar alterações'}
      </button>

      {confirmando ? (
        <div className="mt-6 rounded-2xl border border-borda p-4">
          <p>Apagar esta sessão? Não dá para desfazer.</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setConfirmando(false)} className="h-12 rounded-full bg-superficie active:bg-borda">
              Manter
            </button>
            <button type="button" onClick={descartar} className="h-12 rounded-full bg-erro font-semibold text-fundo">
              Apagar
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirmando(true)} className="mt-6 min-h-12 shrink-0 rounded-full text-erro active:bg-borda">
          {emAndamento ? 'Descartar treino' : 'Apagar sessão'}
        </button>
      )}
    </Tela>
  )
}

type Props = { item: ItemDaSessao; linhas: Linha[]; ultima?: Registro; aoMudar: (linhas: Linha[]) => void }

function Exercicio({ item, linhas, ultima, aoMudar }: Props) {
  const sugestaoAntes = ultima ? sugestaoDeCarga(ultima.series, item.planejadas, item.max, item.incremento) : null
  const sugestaoDepois = sugestaoDeCarga(feitas(paraBanco(linhas)), item.planejadas, item.max, item.incremento)

  const mudarLinha = (posicao: number, parte: Partial<Linha>) => aoMudar(linhas.map((l, i) => (i === posicao ? { ...l, ...parte } : l)))
  const menor = 'flex min-h-11 items-center gap-1 rounded-full px-3 text-suave active:bg-borda disabled:opacity-30'

  return (
    <section className="mt-5 rounded-2xl bg-superficie p-3">
      <h2 className="font-semibold wrap-break-word">
        <Link to={`/exercicios/${item.exercicioId}`} className="underline decoration-borda underline-offset-4">
          {item.nome}
        </Link>
      </h2>
      <p className="text-sm text-suave">
        {item.planejadas} séries de {item.min} a {item.max} reps
      </p>

      {sugestaoAntes !== null && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-fundo p-3 text-sm">
          <TrendingUp aria-hidden="true" size={18} className="text-destaque-claro" />
          <span className="flex-1">Você bateu o topo na última vez. Que tal {formatar(sugestaoAntes)} kg?</span>
          <button
            type="button"
            onClick={() => aoMudar(linhas.map((l) => ({ ...l, carga: String(sugestaoAntes).replace('.', ',') })))}
            className="min-h-11 rounded-full bg-destaque px-4 font-semibold text-white"
          >
            Usar
          </button>
        </div>
      )}

      <div className="mt-3 grid grid-cols-[1.5rem_1fr_1fr_5.5rem] items-center gap-2 text-sm text-suave">
        <span>#</span>
        <span>kg</span>
        <span>reps</span>
        <span>última vez</span>
        {linhas.map((linha, i) => {
          const antes = ultima?.series[i]
          return (
            <div key={i} className="contents">
              <span className="tabular-nums">{i + 1}</span>
              <input
                aria-label={`${item.nome}, série ${i + 1}, carga em kg`}
                className={`${campo} min-w-0 bg-fundo px-2 text-center tabular-nums`}
                inputMode="decimal"
                value={linha.carga}
                onChange={(e) => mudarLinha(i, { carga: e.target.value })}
              />
              <input
                aria-label={`${item.nome}, série ${i + 1}, repetições`}
                className={`${campo} min-w-0 bg-fundo px-2 text-center tabular-nums`}
                inputMode="numeric"
                placeholder={antes ? String(antes.reps) : ''}
                value={linha.reps}
                onChange={(e) => mudarLinha(i, { reps: e.target.value })}
              />
              <span className="tabular-nums">{antes ? `${formatar(antes.carga)} × ${antes.reps}` : '—'}</span>
            </div>
          )
        })}
      </div>

      <div className="mt-2 flex justify-end gap-2 text-sm">
        <button type="button" className={menor} disabled={linhas.length <= 1} onClick={() => aoMudar(linhas.slice(0, -1))}>
          <Minus aria-hidden="true" size={16} /> Tirar série
        </button>
        <button type="button" className={menor} onClick={() => aoMudar([...linhas, { carga: linhas.at(-1)?.carga ?? '', reps: '' }])}>
          <Plus aria-hidden="true" size={16} /> Série
        </button>
      </div>

      {sugestaoDepois !== null && (
        <p role="status" className="mt-1 text-sm text-destaque-claro">
          Topo da faixa em todas as séries. Na próxima, suba para {formatar(sugestaoDepois)} kg.
        </p>
      )}
    </section>
  )
}
