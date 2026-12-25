import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import Abas from '../components/Abas.tsx'
import EnviarImagem from '../components/EnviarImagem.tsx'
import Ilustracao from '../components/Ilustracao.tsx'
import Tela from '../components/Tela.tsx'
import Voltar from '../components/Voltar.tsx'
import { db, type Exercicio } from '../db.ts'
import { botaoPrincipal, campo } from '../estilos.ts'

// Página de um exercício da biblioteca. Nome e músculo são fixos; a anotação é sua.
export default function ExercicioDetalhe({ exercicio }: { exercicio: Exercicio }) {
  const [observacoes, setObservacoes] = useState(exercicio.observacoes)
  const [aviso, setAviso] = useState('')

  const variacoes = useLiveQuery(async () => {
    if (!exercicio.movimento) return []
    const iguais = await db.exercicios.where('movimento').equals(exercicio.movimento).sortBy('nome')
    return iguais.filter((e) => e.id !== exercicio.id)
  }, [exercicio.id, exercicio.movimento])

  async function salvar() {
    try {
      await db.exercicios.update(exercicio.id, { observacoes: observacoes.trim() })
      setAviso('Anotação salva.')
    } catch {
      setAviso('Não foi possível salvar. Tente de novo.')
    }
  }

  return (
    <Tela titulo={exercicio.nome}>
      <p className="mt-1 text-suave">
        {exercicio.grupo} · {exercicio.equipamento}
      </p>
      {exercicio.original && (
        <p lang="en" className="text-sm text-suave">
          {exercicio.original}
        </p>
      )}

      <Abas estatisticas={false} />
      <div className="mt-4 flex shrink-0 flex-col">
        <Ilustracao exercicio={exercicio} />
      </div>
      <EnviarImagem exercicioId={exercicio.id} />

      <label className="mt-6 flex flex-col gap-2 font-medium">
        Suas observações
        <textarea
          className={campo}
          rows={3}
          value={observacoes}
          onChange={(e) => {
            setObservacoes(e.target.value)
            setAviso('')
          }}
          placeholder="Ex.: banco na posição 3"
          maxLength={300}
        />
      </label>
      <button type="button" onClick={salvar} className={`${botaoPrincipal} mt-3 shrink-0`}>
        Salvar anotação
      </button>
      <p role="status" className="mt-2 min-h-6 text-center text-suave">
        {aviso}
      </p>

      {variacoes && variacoes.length > 0 && (
        <section className="mt-4">
          <h2 className="mb-2 font-semibold text-suave">Outras variações</h2>
          <ul className="divide-y divide-borda rounded-2xl bg-superficie">
            {variacoes.map((v) => (
              <li key={v.id}>
                <Link to={`/exercicios/${v.id}`} replace className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-borda">
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium wrap-break-word">{v.nome}</span>
                    <span className="block text-sm text-suave">{v.equipamento}</span>
                  </span>
                  <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-suave" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Voltar texto="Voltar" />
    </Tela>
  )
}
