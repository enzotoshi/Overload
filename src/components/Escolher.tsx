import { useLiveQuery } from 'dexie-react-hooks'
import { Plus } from 'lucide-react'
import { useState } from 'react'
import { criarFiltroDeNome } from '../busca.ts'
import { db, GRUPOS, type Exercicio } from '../db.ts'
import { campo } from '../estilos.ts'
import Ilustracao from './Ilustracao.tsx'

// Busca para escolher um exercício sem sair do formulário do treino.
export default function Escolher({ aoEscolher }: { aoEscolher: (exercicio: Exercicio) => void }) {
  const [busca, setBusca] = useState('')
  const [grupo, setGrupo] = useState('')
  const exercicios = useLiveQuery(() => db.exercicios.orderBy('nome').toArray())

  const combina = criarFiltroDeNome(busca)
  const encontrados =
    busca || grupo ? (exercicios ?? []).filter((e) => (!grupo || e.grupo === grupo) && combina(`${e.nome} ${e.original ?? ''}`)) : []

  return (
    <div className="flex flex-col gap-3">
      <input
        type="search"
        aria-label="Buscar exercício para adicionar"
        placeholder="Buscar: supino, rosca, remada…"
        className={campo}
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
      />
      <select aria-label="Músculo" className={campo} value={grupo} onChange={(e) => setGrupo(e.target.value)}>
        <option value="">Músculo</option>
        {GRUPOS.map((g) => (
          <option key={g}>{g}</option>
        ))}
      </select>
      {(busca || grupo) && (
        <ul className="max-h-80 divide-y divide-borda overflow-y-auto rounded-2xl bg-superficie">
          {encontrados.length === 0 && <li className="p-4 text-suave">Nada encontrado.</li>}
          {encontrados.slice(0, 40).map((exercicio) => (
            <li key={exercicio.id}>
              <button
                type="button"
                onClick={() => {
                  aoEscolher(exercicio)
                  setBusca('')
                }}
                className="flex min-h-16 w-full items-center gap-3 px-3 py-2 text-left active:bg-borda"
              >
                <Ilustracao exercicio={exercicio} mini />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium wrap-break-word">{exercicio.nome}</span>
                  <span className="block text-sm text-suave">{exercicio.equipamento}</span>
                </span>
                <Plus aria-hidden="true" size={20} className="shrink-0 text-destaque-claro" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
