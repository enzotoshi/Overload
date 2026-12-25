import { cargaMaxima, historicoDoExercicio } from './calculos.ts'
import { db, type Treino } from './db.ts'
import { lerPerfil } from './perfil.ts'

// Abre a sessão em andamento ou cria uma nova a partir do treino.
export async function iniciarSessao(treino: Treino) {
  return db.transaction('rw', db.sessoes, db.exercicios, async () => {
    const aberta = await db.sessoes.where('fim').equals(0).first()
    if (aberta) return aberta.id

    const anteriores = await db.sessoes.toArray()
    const exercicios = await db.exercicios.bulkGet(treino.itens.map((i) => i.exercicioId))

    const { min, max } = lerPerfil() // a faixa de repetições vem do perfil
    const itens = treino.itens.flatMap(({ series, ...item }, posicao) => {
      const exercicio = exercicios[posicao]
      if (!exercicio) return []
      const ultima = historicoDoExercicio(anteriores, item.exercicioId).at(-1)
      return [
        {
          ...item,
          min,
          max,
          nome: exercicio.nome,
          planejadas: series,
          // a carga já vem preenchida com a da última vez; as repetições, não
          series: Array.from({ length: series }, (_, i) => ({
            carga: ultima ? (ultima.series[i]?.carga ?? cargaMaxima(ultima.series)) : null,
            reps: null,
          })),
        },
      ]
    })

    return db.sessoes.add({ treinoNome: treino.nome, inicio: Date.now(), fim: 0, itens })
  })
}
