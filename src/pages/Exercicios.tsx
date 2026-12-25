import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Plus } from 'lucide-react'
import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { criarFiltroDeNome } from '../busca.ts'
import Ilustracao from '../components/Ilustracao.tsx'
import Tela from '../components/Tela.tsx'
import { db, EQUIPAMENTOS, GRUPOS } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'

const POR_VEZ = 40 // mostrar aos poucos deixa a tela rápida no celular

export default function Exercicios() {
  const exercicios = useLiveQuery(() => db.exercicios.orderBy('nome').toArray())

  // Os filtros ficam no endereço (?busca=curl), então não se perdem ao voltar.
  const [params, setParams] = useSearchParams()
  const busca = params.get('busca') ?? ''
  const grupo = params.get('grupo') ?? ''
  const equipamento = params.get('equipamento') ?? ''
  const soMeus = params.get('meus') === '1'
  const limite = Number(params.get('limite')) || POR_VEZ

  function filtrar(chave: string, valor: string) {
    setParams(
      (atual) => {
        if (valor) atual.set(chave, valor)
        else atual.delete(chave)
        if (chave !== 'limite') atual.delete('limite') // filtro novo, lista do começo
        return atual
      },
      { replace: true },
    )
  }

  // useMemo: só refaz a filtragem quando algum destes valores muda.
  const encontrados = useMemo(() => {
    const combina = criarFiltroDeNome(busca)
    return (exercicios ?? []).filter(
      (e) =>
        (!grupo || e.grupo === grupo) &&
        (!equipamento || e.equipamento === equipamento) &&
        (!soMeus || !e.slug) &&
        combina(`${e.nome} ${e.original ?? ''}`),
    )
  }, [exercicios, busca, grupo, equipamento, soMeus])

  if (!exercicios) {
    return (
      <Tela titulo="Exercícios">
        <p className="mt-6 text-suave">Carregando a biblioteca…</p>
      </Tela>
    )
  }

  return (
    <Tela titulo="Exercícios">
      <div className="mt-5 flex flex-col gap-3">
        <input
          type="search"
          aria-label="Buscar exercício"
          placeholder="Buscar: supino, rosca, remada…"
          className={campo}
          value={busca}
          onChange={(e) => filtrar('busca', e.target.value)}
          enterKeyHint="search"
        />
        <div className="grid grid-cols-2 gap-3">
          <select aria-label="Músculo" className={campo} value={grupo} onChange={(e) => filtrar('grupo', e.target.value)}>
            <option value="">Músculo</option>
            {GRUPOS.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
          <select
            aria-label="Equipamento"
            className={campo}
            value={equipamento}
            onChange={(e) => filtrar('equipamento', e.target.value)}
          >
            <option value="">Equipamento</option>
            {EQUIPAMENTOS.map((e) => (
              <option key={e}>{e}</option>
            ))}
          </select>
        </div>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            className="size-5 accent-destaque"
            checked={soMeus}
            onChange={(e) => filtrar('meus', e.target.checked ? '1' : '')}
          />
          Só os que eu criei
        </label>
      </div>

      <p role="status" className="mt-2 mb-2 text-sm text-suave tabular-nums">
        {encontrados.length} {encontrados.length === 1 ? 'exercício' : 'exercícios'}
      </p>

      {encontrados.length === 0 ? (
        <p className="py-8 text-center text-suave">Nada encontrado. Tente outra palavra, limpe os filtros ou crie o exercício.</p>
      ) : (
        <ul className="divide-y divide-borda rounded-2xl bg-superficie">
          {encontrados.slice(0, limite).map((exercicio) => (
            <li key={exercicio.id}>
              <Link to={`/exercicios/${exercicio.id}`} className="flex min-h-16 items-center gap-3 px-3 py-2 active:bg-borda">
                <Ilustracao exercicio={exercicio} mini />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium wrap-break-word">{exercicio.nome}</span>
                  <span className="block truncate text-sm text-suave">
                    {exercicio.grupo} · {exercicio.equipamento}
                  </span>
                  {exercicio.original && <span lang="en" className="block truncate text-xs text-suave">{exercicio.original}</span>}
                </span>
                <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-suave" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {encontrados.length > limite && (
        <button
          type="button"
          onClick={() => filtrar('limite', String(limite + POR_VEZ))}
          className="mt-4 min-h-12 shrink-0 rounded-full bg-superficie active:bg-borda"
        >
          Mostrar mais
        </button>
      )}

      <Link to="/creditos" className="mt-4 flex min-h-11 shrink-0 items-center justify-center text-sm text-suave underline">
        Créditos das imagens
      </Link>

      <div className="pointer-events-none sticky bottom-0 mt-auto flex justify-end pt-4">
        <Link to="/exercicios/novo" className={`${botaoPrincipal} pointer-events-auto`}>
          <Plus aria-hidden="true" size={20} />
          Criar
        </Link>
      </div>
    </Tela>
  )
}
