import { Pause, Play, Square } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import Tela from '../components/Tela.tsx'
import { db } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'
import { APARELHOS, duracaoTotal, faseEm, montarFases, PROTOCOLOS, relogio, tirosFeitos, type Aparelho, type Config, type Tipo } from '../hiit.ts'

// O treino em andamento fica no localStorage: trocar de tela ou recarregar não zera o relógio.
const CHAVE = 'fichafit-hiit'
type Andamento = { aparelho: Aparelho; config: Config; inicio: number; pausadoEm: number; pausado: number }

function ler(): Andamento | null {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? 'null') as Andamento | null
    return salvo?.config && salvo.inicio ? salvo : null
  } catch {
    return null
  }
}

const NOMES: Record<Tipo, string> = { aquecimento: 'Aquecimento', forte: 'FORTE', leve: 'Leve', volta: 'Volta à calma' }

const DICAS: Record<Aparelho, { forte: string; leve: string }> = {
  Esteira: { forte: 'Corra rápido', leve: 'Caminhe' },
  Bicicleta: { forte: 'Pedale rápido, com carga', leve: 'Pedale solto' },
  'Elíptico': { forte: 'Acelere, com resistência', leve: 'Movimento calmo' },
}

let audio: AudioContext | undefined
function apitar(vezes: number) {
  navigator.vibrate?.(Array(vezes).fill([200, 100]).flat())
  if (!audio) return
  for (let i = 0; i < vezes; i++) {
    const som = audio.createOscillator()
    const volume = audio.createGain()
    som.frequency.value = 880
    volume.gain.value = 0.3
    som.connect(volume).connect(audio.destination)
    som.start(audio.currentTime + i * 0.3)
    som.stop(audio.currentTime + i * 0.3 + 0.2)
  }
}
// O navegador só libera som depois de um toque na tela.
function ligarSom() {
  audio ??= new AudioContext()
  void audio.resume()
}

export default function Hiit() {
  const [andamento, setAndamento] = useState(ler)
  const [aviso, setAviso] = useState('')

  function mudar(novo: Andamento | null) {
    if (novo) localStorage.setItem(CHAVE, JSON.stringify(novo))
    else localStorage.removeItem(CHAVE)
    setAndamento(novo)
  }

  async function encerrar(a: Andamento, decorrido: number, salvar: boolean) {
    mudar(null)
    if (!salvar) return setAviso('')
    const fases = montarFases(a.config)
    try {
      await db.hiit.add({
        aparelho: a.aparelho,
        inicio: a.inicio,
        duracao: Math.round(Math.min(decorrido, duracaoTotal(fases))),
        rodadas: tirosFeitos(fases, decorrido),
        forte: a.config.forte,
        leve: a.config.leve,
      })
      setAviso('Treino salvo no histórico.')
    } catch {
      setAviso('Não foi possível salvar o treino.')
    }
  }

  if (andamento) return <Cronometro andamento={andamento} mudar={mudar} encerrar={encerrar} />

  return (
    <Preparar
      aviso={aviso}
      comecar={(aparelho, config) => {
        ligarSom()
        setAviso('')
        mudar({ aparelho, config, inicio: Date.now(), pausadoEm: 0, pausado: 0 })
      }}
    />
  )
}

const CAMPOS = [
  { chave: 'aquecimento', rotulo: 'Aquecimento (min)', emMinutos: true, min: 0, max: 30 },
  { chave: 'volta', rotulo: 'Volta à calma (min)', emMinutos: true, min: 0, max: 30 },
  { chave: 'forte', rotulo: 'Forte (seg)', emMinutos: false, min: 5, max: 600 },
  { chave: 'leve', rotulo: 'Leve (seg)', emMinutos: false, min: 5, max: 600 },
  { chave: 'rodadas', rotulo: 'Rodadas', emMinutos: false, min: 1, max: 40 },
] as const

function Preparar({ aviso, comecar }: { aviso: string; comecar: (a: Aparelho, c: Config) => void }) {
  const [aparelho, setAparelho] = useState<Aparelho>('Esteira')
  const [protocolo, setProtocolo] = useState('Iniciante')
  const paraTexto = (c: Config) => Object.fromEntries(CAMPOS.map((f) => [f.chave, String(f.emMinutos ? c[f.chave] / 60 : c[f.chave])]))
  const [valores, setValores] = useState(() => paraTexto(PROTOCOLOS[0].config))
  const [erro, setErro] = useState('')

  const numeros = Object.fromEntries(CAMPOS.map((f) => [f.chave, Number(valores[f.chave].replace(',', '.'))]))
  const config = Object.fromEntries(CAMPOS.map((f) => [f.chave, Math.round(numeros[f.chave] * (f.emMinutos ? 60 : 1))])) as Config
  const errado = CAMPOS.find((f) => !valores[f.chave].trim() || !(numeros[f.chave] >= f.min && numeros[f.chave] <= f.max))

  const opcao = (ativa: boolean) =>
    `min-h-12 rounded-xl px-2 ${ativa ? 'bg-destaque font-semibold text-white' : 'bg-superficie active:bg-borda'}`

  return (
    <Tela titulo="HIIT">
      <p className="mt-1 text-suave">Tiros fortes alternados com recuperação.</p>

      <h2 className="mt-5 mb-2 font-semibold">Aparelho</h2>
      <div className="grid grid-cols-3 gap-2">
        {APARELHOS.map((a) => (
          <button key={a} type="button" aria-pressed={aparelho === a} className={opcao(aparelho === a)} onClick={() => setAparelho(a)}>
            {a}
          </button>
        ))}
      </div>

      <h2 className="mt-5 mb-2 font-semibold">Nível</h2>
      <div className="grid grid-cols-2 gap-2">
        {PROTOCOLOS.map((p) => (
          <button
            key={p.nome}
            type="button"
            aria-pressed={protocolo === p.nome}
            className={`${opcao(protocolo === p.nome)} py-2`}
            onClick={() => {
              setProtocolo(p.nome)
              setValores(paraTexto(p.config))
              setErro('')
            }}
          >
            <span className="block">{p.nome}</span>
            <span className="block text-sm tabular-nums">
              {p.config.forte}s / {p.config.leve}s × {p.config.rodadas}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        {CAMPOS.map((f) => (
          <label key={f.chave} className="flex flex-col gap-1 text-sm text-suave">
            {f.rotulo}
            <input
              className={`${campo} tabular-nums`}
              inputMode="decimal"
              value={valores[f.chave]}
              onChange={(e) => {
                setValores({ ...valores, [f.chave]: e.target.value })
                setProtocolo('')
                setErro('')
              }}
            />
          </label>
        ))}
      </div>

      {erro && (
        <p role="alert" className="mt-3 text-erro">
          {erro}
        </p>
      )}
      <button
        type="button"
        className={`${botaoPrincipal} mt-5 shrink-0`}
        onClick={() => (errado ? setErro(`${errado.rotulo}: use de ${errado.min} a ${errado.max}.`) : comecar(aparelho, config))}
      >
        <Play aria-hidden="true" size={20} />
        Começar{errado ? '' : ` · ${relogio(duracaoTotal(montarFases(config)))}`}
      </button>
      <p role="status" className="mt-3 min-h-6 text-center">
        {aviso && (
          <>
            {aviso}{' '}
            <Link to="/historico" className="underline">
              Ver
            </Link>
          </>
        )}
      </p>
      <p className="text-sm text-suave">Sentiu tontura, dor no peito ou falta de ar fora do normal? Pare.</p>
    </Tela>
  )
}

type PropsDoCronometro = {
  andamento: Andamento
  mudar: (a: Andamento | null) => void
  encerrar: (a: Andamento, decorrido: number, salvar: boolean) => void
}

function Cronometro({ andamento, mudar, encerrar }: PropsDoCronometro) {
  const [agora, setAgora] = useState(() => Date.now())
  const [confirmando, setConfirmando] = useState(false)
  const fases = montarFases(andamento.config)
  const pausado = andamento.pausadoEm > 0
  // Conta pelo relógio do aparelho: não atrasa com a tela apagada.
  const decorrido = Math.max(0, ((andamento.pausadoEm || agora) - andamento.inicio - andamento.pausado) / 1000)
  const atual = faseEm(fases, decorrido)
  const indice = atual ? atual.indice : fases.length

  useEffect(() => {
    const id = setInterval(() => setAgora(Date.now()), 200)
    return () => clearInterval(id)
  }, [])

  // Apita quando a fase muda (2 vezes = forte).
  const anterior = useRef(indice)
  useEffect(() => {
    if (anterior.current !== indice) apitar(fases[indice]?.tipo === 'forte' ? 2 : fases[indice] ? 1 : 3)
    anterior.current = indice
  })

  // Acabou: salva uma vez só. Se ficou esquecido por mais de 1 hora, descarta.
  const terminou = useRef(false)
  useEffect(() => {
    if (atual || terminou.current) return
    terminou.current = true
    encerrar(andamento, decorrido, decorrido < duracaoTotal(fases) + 3600)
  })

  // Impede a tela de apagar durante o treino (onde o navegador permite).
  useEffect(() => {
    if (pausado) return
    let trava: WakeLockSentinel | undefined
    let saiu = false
    const travar = async () => {
      try {
        const nova = await navigator.wakeLock?.request('screen')
        if (saiu) await nova?.release()
        else trava = nova
      } catch {
        // sem permissão ou bateria fraca: o relógio continua certo mesmo assim
      }
    }
    void travar()
    document.addEventListener('visibilitychange', travar)
    return () => {
      saiu = true
      document.removeEventListener('visibilitychange', travar)
      void trava?.release()
    }
  }, [pausado])

  if (!atual) return null
  const { fase, resta } = atual
  const forte = fase.tipo === 'forte'
  const proxima = fases[indice + 1]
  const dica = DICAS[andamento.aparelho][forte ? 'forte' : 'leve']

  function alternarPausa() {
    ligarSom()
    const t = Date.now()
    setAgora(t)
    mudar(pausado ? { ...andamento, pausado: andamento.pausado + t - andamento.pausadoEm, pausadoEm: 0 } : { ...andamento, pausadoEm: t })
  }

  return (
    <Tela titulo={`HIIT · ${andamento.aparelho}`}>
      <div className={`mt-4 flex flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center ${forte ? 'bg-destaque text-white' : 'bg-superficie'}`}>
        <p aria-live="assertive" className="text-3xl font-bold">
          {pausado ? 'Pausado' : NOMES[fase.tipo]}
        </p>
        <p className="my-2 text-8xl font-bold tabular-nums">{relogio(resta)}</p>
        <p className="text-lg">
          {dica} · esforço {forte ? '8 a 9' : '3 a 4'} de 10
        </p>
        {fase.rodada > 0 && fase.tipo !== 'volta' && (
          <p className="mt-2 tabular-nums">
            Rodada {fase.rodada} de {andamento.config.rodadas}
          </p>
        )}
      </div>

      <p className="mt-3 text-center text-suave tabular-nums">
        {proxima ? `Depois: ${NOMES[proxima.tipo]} (${relogio(proxima.segundos)})` : 'Última parte'} · total restante{' '}
        {relogio(Math.ceil(duracaoTotal(fases) - decorrido))}
      </p>

      {confirmando ? (
        <div className="mt-3 grid shrink-0 grid-cols-3 gap-2">
          <button type="button" className="min-h-12 rounded-full bg-superficie" onClick={() => setConfirmando(false)}>
            Voltar
          </button>
          <button type="button" className="min-h-12 rounded-full bg-superficie text-erro" onClick={() => encerrar(andamento, decorrido, false)}>
            Descartar
          </button>
          <button type="button" className="min-h-12 rounded-full bg-destaque font-semibold text-white" onClick={() => encerrar(andamento, decorrido, true)}>
            Salvar
          </button>
        </div>
      ) : (
        <div className="mt-3 grid shrink-0 grid-cols-2 gap-3">
          <button type="button" className={botaoPrincipal} onClick={alternarPausa}>
            {pausado ? <Play aria-hidden="true" size={20} /> : <Pause aria-hidden="true" size={20} />}
            {pausado ? 'Continuar' : 'Pausar'}
          </button>
          <button type="button" className="flex h-12 items-center justify-center gap-2 rounded-full bg-superficie active:bg-borda" onClick={() => setConfirmando(true)}>
            <Square aria-hidden="true" size={18} />
            Encerrar
          </button>
        </div>
      )}
    </Tela>
  )
}
