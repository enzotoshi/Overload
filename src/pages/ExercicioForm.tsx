import { useLiveQuery } from 'dexie-react-hooks'
import { lazy, Suspense, useState, type SubmitEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import EnviarImagem from '../components/EnviarImagem.tsx'
import Ilustracao from '../components/Ilustracao.tsx'
import Abas from '../components/Abas.tsx'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { db, EQUIPAMENTOS, GRUPOS, type Equipamento, type Exercicio, type GrupoMuscular } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'
import { useVoltar } from '../useVoltar.ts'
import ExercicioDetalhe from './ExercicioDetalhe.tsx'

// Os gráficos só são baixados quando a aba é aberta.
const Estatisticas = lazy(() => import('../components/Estatisticas.tsx'))

// Decide o que mostrar: exercício novo, um seu (editável) ou um da biblioteca.
export default function ExercicioForm() {
  const { id } = useParams() // vem do endereço: /exercicios/3 -> id = "3"
  const [params] = useSearchParams()

  // null = não encontrado; undefined = ainda lendo o banco
  const exercicio = useLiveQuery(
    async () => (id ? ((await db.exercicios.get(Number(id))) ?? null) : null),
    [id],
  )

  if (exercicio === undefined) return null

  if (id && !exercicio) {
    return (
      <Tela titulo="Exercício não encontrado">
        <Link to="/exercicios" className={`${botaoPrincipal} mt-6`}>
          Voltar para a lista
        </Link>
      </Tela>
    )
  }

  if (exercicio && params.get('aba') === 'estatisticas') {
    return (
      <Tela titulo={exercicio.nome}>
        <Abas estatisticas />
        <Suspense fallback={<p className="mt-6 text-suave">Carregando…</p>}>
          <Estatisticas exercicioId={exercicio.id} />
        </Suspense>
        <Voltar texto="Voltar" />
      </Tela>
    )
  }

  if (exercicio?.slug) return <ExercicioDetalhe key={id} exercicio={exercicio} />

  // A "key" reinicia o formulário quando o exercício muda.
  return <Formulario key={id ?? 'novo'} exercicio={exercicio ?? undefined} />
}

function Formulario({ exercicio }: { exercicio?: Exercicio }) {
  const voltar = useVoltar()

  // Estado: o que está escrito no formulário agora.
  const [nome, setNome] = useState(exercicio?.nome ?? '')
  const [grupo, setGrupo] = useState<GrupoMuscular | ''>(exercicio?.grupo ?? '')
  const [equipamento, setEquipamento] = useState<Equipamento | ''>(exercicio?.equipamento ?? '')
  const [observacoes, setObservacoes] = useState(exercicio?.observacoes ?? '')
  const [erro, setErro] = useState('')
  const [confirmando, setConfirmando] = useState(false)
  const [salvando, setSalvando] = useState(false)

  async function salvar(evento: SubmitEvent) {
    evento.preventDefault() // impede o navegador de recarregar a página
    const nomeLimpo = nome.trim()
    if (!nomeLimpo) return setErro('Escreva o nome do exercício.')
    if (!grupo) return setErro('Escolha o grupo muscular.')

    if (!equipamento) return setErro('Escolha o equipamento.')

    setSalvando(true)
    try {
      const repetido = await db.exercicios
        .filter((e) => e.id !== exercicio?.id && e.nome.toLowerCase() === nomeLimpo.toLowerCase())
        .first()
      if (repetido) {
        setSalvando(false)
        return setErro('Já existe um exercício com esse nome.')
      }

      const dados = { nome: nomeLimpo, grupo, equipamento, observacoes: observacoes.trim() }
      if (exercicio) await db.exercicios.update(exercicio.id, dados)
      else await db.exercicios.add(dados)

      voltar()
    } catch {
      setSalvando(false)
      setErro('Não foi possível salvar. Verifique se o navegador não está em modo anônimo e tente de novo.')
    }
  }

  async function apagar() {
    if (!exercicio) return
    // Sai da tela antes de apagar, para não piscar "não encontrado".
    voltar()
    await db.imagens.delete(exercicio.id)
    // tira dos treinos montados; o histórico guarda o nome e continua
    await db.treinos.toCollection().modify((t) => {
      t.itens = t.itens.filter((i) => i.exercicioId !== exercicio.id)
    })
    await db.exercicios.delete(exercicio.id)
  }

  return (
    <Tela titulo={exercicio ? 'Editar exercício' : 'Novo exercício'}>
      {exercicio && <Abas estatisticas={false} />}
      {exercicio && (
        <div className="mt-4 flex shrink-0 flex-col">
          <Ilustracao exercicio={exercicio} />
          <EnviarImagem exercicioId={exercicio.id} />
        </div>
      )}

      <form onSubmit={salvar} className="mt-6 flex flex-col gap-5">
        <label className="flex flex-col gap-2 font-medium">
          Nome
          <input
            className={campo}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Supino reto"
            maxLength={60}
            autoComplete="off"
          />
        </label>

        <label className="flex flex-col gap-2 font-medium">
          Grupo muscular
          <select className={campo} value={grupo} onChange={(e) => setGrupo(e.target.value as GrupoMuscular)}>
            <option value="" disabled>
              Escolha um grupo
            </option>
            {GRUPOS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 font-medium">
          Equipamento
          <select className={campo} value={equipamento} onChange={(e) => setEquipamento(e.target.value as Equipamento)}>
            <option value="" disabled>
              Escolha o equipamento
            </option>
            {EQUIPAMENTOS.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 font-medium">
          Observações (opcional)
          <textarea
            className={campo}
            rows={3}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Ex.: banco na posição 3"
            maxLength={300}
          />
        </label>

        {erro && (
          <p role="alert" className="text-erro">
            {erro}
          </p>
        )}

        <button type="submit" className={botaoPrincipal} disabled={salvando}>
          Salvar
        </button>
        <Voltar texto="Cancelar" />
      </form>

      {exercicio &&
        (confirmando ? (
          <div className="mt-8 rounded-2xl border border-borda p-4">
            <p>Apagar “{exercicio.nome}”? Ele sai dos treinos e as estatísticas somem. Não dá para desfazer.</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button type="button" onClick={() => setConfirmando(false)} className="h-12 rounded-full bg-superficie active:bg-borda">
                Manter
              </button>
              <button type="button" onClick={apagar} className="h-12 rounded-full bg-erro font-semibold text-fundo active:scale-[0.97]">
                Apagar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmando(true)} className="mt-8 h-12 rounded-full text-erro active:bg-borda">
            Apagar exercício
          </button>
        ))}
    </Tela>
  )
}
