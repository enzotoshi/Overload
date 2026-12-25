import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react'
import { useState, type SubmitEvent } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router'
import { formatar, lerNumero } from '../calculos.ts'
import Escolher from '../components/Escolher.tsx'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { db, type Treino } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'
import { lerPerfil } from '../perfil.ts'
import { DIAS } from '../semana.ts'

export default function TreinoForm() {
  const { id } = useParams()
  const dados = useLiveQuery(async () => {
    const treinos = await db.treinos.toArray()
    const treino = treinos.find((t) => t.id === Number(id))
    const nomes = new Map((await db.exercicios.bulkGet(treino?.itens.map((i) => i.exercicioId) ?? [])).flatMap((e) => (e ? [[e.id, e.nome] as const] : [])))
    return { treino, nomes, quantos: treinos.length }
  }, [id])

  if (!dados) return null
  return <Formulario key={id ?? 'novo'} treino={dados.treino} nomesIniciais={dados.nomes} quantos={dados.quantos} />
}

// Na tela, os números ficam como texto enquanto você digita.
type Linha = { exercicioId: number; nome: string; series: string; min: string; max: string; incremento: string }

function Formulario({ treino, nomesIniciais, quantos }: { treino?: Treino; nomesIniciais: Map<number, string>; quantos: number }) {
  const navigate = useNavigate()
  const [nome, setNome] = useState(treino?.nome ?? `Treino ${String.fromCharCode(65 + (quantos % 26))}`)
  const [linhas, setLinhas] = useState<Linha[]>(() =>
    (treino?.itens ?? []).flatMap((i) => {
      const nomeDoExercicio = nomesIniciais.get(i.exercicioId)
      if (!nomeDoExercicio) return []
      return [{ exercicioId: i.exercicioId, nome: nomeDoExercicio, series: String(i.series), min: String(i.min), max: String(i.max), incremento: formatar(i.incremento) }]
    }),
  )
  // vindo de um dia da semana (?dia=2), ele já começa marcado
  const [busca] = useSearchParams()
  const [dias, setDias] = useState<number[]>(() => treino?.dias ?? DIAS.flatMap((_, d) => (busca.get('dia') === String(d) ? [d] : [])))
  const [erro, setErro] = useState('')
  const [confirmando, setConfirmando] = useState(false)

  const mudar = (posicao: number, parte: Partial<Linha>) =>
    setLinhas((atuais) => atuais.map((l, i) => (i === posicao ? { ...l, ...parte } : l)))

  const mover = (posicao: number, passo: number) =>
    setLinhas((atuais) => {
      const copia = [...atuais]
      const [linha] = copia.splice(posicao, 1)
      copia.splice(posicao + passo, 0, linha)
      return copia
    })

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault()
    if (!nome.trim()) return setErro('Dê um nome ao treino.')
    if (!linhas.length) return setErro('Adicione pelo menos um exercício.')

    const itens = linhas.map((l) => ({
      exercicioId: l.exercicioId,
      series: Number(l.series),
      min: Number(l.min),
      max: Number(l.max),
      incremento: lerNumero(l.incremento) ?? 0,
    }))
    const errado = itens.findIndex(
      (i) => ![i.series, i.min, i.max].every(Number.isInteger) || i.series < 1 || i.series > 20 || i.min < 1 || i.max < i.min || i.max > 999,
    )
    if (errado >= 0) return setErro(`Confira "${linhas[errado].nome}": séries de 1 a 20 e faixa como 8 a 12.`)

    try {
      const dados = { nome: nome.trim(), itens, dias }
      if (treino) await db.treinos.update(treino.id, dados)
      else await db.treinos.add(dados)
      // volta mostrando um dia em que este treino aparece
      const pedido = Number(busca.get('dia') ?? -1)
      const mostrar = dias.includes(pedido) ? pedido : dias[0]
      navigate(mostrar === undefined ? '/?dia=todos' : `/?dia=${mostrar}`, { replace: true })
    } catch {
      setErro('Não foi possível salvar. Tente de novo.')
    }
  }

  async function apagar() {
    navigate('/', { replace: true })
    if (treino) await db.treinos.delete(treino.id)
  }

  const numero = (posicao: number, chave: 'series' | 'min' | 'max' | 'incremento', rotulo: string) => (
    <label className="flex flex-col gap-1 text-sm text-suave">
      {rotulo}
      <input
        className={`${campo} px-2 text-center tabular-nums`}
        inputMode={chave === 'incremento' ? 'decimal' : 'numeric'}
        value={linhas[posicao][chave]}
        onChange={(e) => mudar(posicao, { [chave]: e.target.value })}
      />
    </label>
  )
  const icone = 'flex size-11 items-center justify-center rounded-full active:bg-borda disabled:opacity-30'

  return (
    <Tela titulo={treino ? 'Editar treino' : 'Novo treino'}>
      <form onSubmit={salvar} className="mt-5 flex flex-col gap-4">
        <label className="flex flex-col gap-2 font-medium">
          Nome
          <input className={campo} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={40} />
        </label>

        <fieldset>
          <legend className="font-medium">Dias da semana</legend>
          <div className="mt-2 grid grid-cols-7 gap-1">
            {DIAS.map((dia, d) => (
              <button
                key={dia.curto}
                type="button"
                aria-pressed={dias.includes(d)}
                aria-label={dia.nome}
                onClick={() => setDias(dias.includes(d) ? dias.filter((x) => x !== d) : [...dias, d].sort())}
                className="h-11 rounded-xl bg-superficie text-sm aria-pressed:bg-destaque aria-pressed:font-semibold aria-pressed:text-white"
              >
                {dia.curto}
              </button>
            ))}
          </div>
        </fieldset>

        {linhas.map((linha, i) => (
          <fieldset key={`${linha.exercicioId}-${i}`} className="rounded-2xl bg-superficie p-3">
            <legend className="sr-only">{linha.nome}</legend>
            <p className="font-semibold wrap-break-word">{linha.nome}</p>
            <div className="flex justify-end">
              <button type="button" className={icone} disabled={i === 0} onClick={() => mover(i, -1)} aria-label={`Subir ${linha.nome}`}>
                <ArrowUp aria-hidden="true" size={20} />
              </button>
              <button type="button" className={icone} disabled={i === linhas.length - 1} onClick={() => mover(i, 1)} aria-label={`Descer ${linha.nome}`}>
                <ArrowDown aria-hidden="true" size={20} />
              </button>
              <button type="button" className={`${icone} text-erro`} onClick={() => setLinhas(linhas.filter((_, p) => p !== i))} aria-label={`Tirar ${linha.nome}`}>
                <Trash2 aria-hidden="true" size={20} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {numero(i, 'series', 'Séries')}
              {numero(i, 'min', 'Reps de')}
              {numero(i, 'max', 'até')}
              {numero(i, 'incremento', '+ kg')}
            </div>
          </fieldset>
        ))}

        <h2 className="mt-2 font-semibold">Adicionar exercício</h2>
        <Escolher
          aoEscolher={(e) => {
            const { series, min, max } = lerPerfil()
            setLinhas((atuais) => [...atuais, { exercicioId: e.id, nome: e.nome, series: String(series), min: String(min), max: String(max), incremento: '2,5' }])
            setErro('')
          }}
        />

        {erro && (
          <p role="alert" className="text-erro">
            {erro}
          </p>
        )}
        <button type="submit" className={`${botaoPrincipal} shrink-0`}>
          Salvar treino
        </button>
        <Voltar texto="Cancelar" />
      </form>

      {treino &&
        (confirmando ? (
          <div className="mt-6 rounded-2xl border border-borda p-4">
            <p>Apagar “{treino.nome}”? O histórico já registrado continua.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmando(false)} className="h-12 rounded-full bg-superficie active:bg-borda">
                Manter
              </button>
              <button type="button" onClick={apagar} className="h-12 rounded-full bg-erro font-semibold text-fundo">
                Apagar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmando(true)} className="mt-6 min-h-12 shrink-0 rounded-full text-erro active:bg-borda">
            Apagar treino
          </button>
        ))}
    </Tela>
  )
}
