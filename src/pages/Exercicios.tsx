import { useLiveQuery } from 'dexie-react-hooks'
import { ChevronRight, Dumbbell, Plus } from 'lucide-react'
import { Link } from 'react-router'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { db, GRUPOS } from '../db.ts'
import { botaoPrincipal } from '../estilos.ts'

export default function Exercicios() {
  // useLiveQuery lê o banco e atualiza a tela sozinho quando os dados mudam.
  const exercicios = useLiveQuery(() => db.exercicios.toArray())

  // undefined = ainda lendo o banco
  if (!exercicios) return <Tela titulo="Exercícios">{null}</Tela>

  const botaoNovo = (
    <Link to="/exercicios/novo" className={botaoPrincipal}>
      <Plus aria-hidden="true" size={20} />
      Novo exercício
    </Link>
  )

  if (exercicios.length === 0) {
    return (
      <Tela titulo="Exercícios">
        <TelaVazia
          Icone={Dumbbell}
          titulo="Nenhum exercício cadastrado"
          texto="Cadastre os exercícios que você faz para depois montar seus treinos."
        >
          {botaoNovo}
        </TelaVazia>
      </Tela>
    )
  }

  return (
    <Tela titulo="Exercícios">
      <div className="mt-6 flex flex-col gap-6">
        {GRUPOS.map((grupo) => {
          const doGrupo = exercicios
            .filter((exercicio) => exercicio.grupo === grupo)
            .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

          if (doGrupo.length === 0) return null

          return (
            <section key={grupo}>
              <h2 className="mb-2 font-semibold text-suave">{grupo}</h2>
              <ul className="divide-y divide-borda overflow-hidden rounded-2xl bg-superficie">
                {/* "key" ajuda o React a saber qual item é qual */}
                {doGrupo.map((exercicio) => (
                  <li key={exercicio.id}>
                    <Link
                      to={`/exercicios/${exercicio.id}`}
                      className="flex min-h-16 items-center gap-3 px-4 py-3 active:bg-borda"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium wrap-break-word">{exercicio.nome}</span>
                        {exercicio.observacoes && (
                          <span className="block truncate text-sm text-suave">{exercicio.observacoes}</span>
                        )}
                      </span>
                      <ChevronRight aria-hidden="true" size={20} className="shrink-0 text-suave" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
      {/* sticky: o botão fica sempre ao alcance do polegar */}
      <div className="sticky bottom-0 mt-auto flex justify-center pt-6">{botaoNovo}</div>
    </Tela>
  )
}
