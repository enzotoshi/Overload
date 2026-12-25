import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useState } from 'react'
import manifesto from '../dados/imagens.json'
import { db, type Exercicio } from '../db.ts'
import Boneco from './Boneco.tsx'

const IMAGENS: Record<string, string[]> = manifesto

// Ordem de preferência: sua imagem > imagem da biblioteca > boneco.
export default function Ilustracao({ exercicio, mini }: { exercicio: Exercicio; mini?: boolean }) {
  // null = você não enviou imagem; undefined = ainda lendo o banco
  const enviada = useLiveQuery(async () => (await db.imagens.get(exercicio.id)) ?? null, [exercicio.id])
  const [quebrada, setQuebrada] = useState(false)

  const moldura = mini ? 'size-14 shrink-0 overflow-hidden rounded-lg' : 'overflow-hidden rounded-2xl'
  if (enviada === undefined) return <span className={`${moldura} block bg-fundo ${mini ? '' : 'h-48'}`} />

  if (enviada) {
    return (
      <span className={`${moldura} block bg-white`}>
        <ImagemEnviada arquivo={enviada.arquivo} alt={mini ? '' : exercicio.nome} className={mini ? 'size-full object-cover' : 'max-h-72 w-full object-contain'} />
      </span>
    )
  }

  const daBiblioteca = (exercicio.slug && IMAGENS[exercicio.slug]) || []
  const caminhos = daBiblioteca.map((c) => import.meta.env.BASE_URL + c)
  const mostrar = mini ? caminhos.slice(0, 1) : caminhos

  if (mostrar.length === 0 || quebrada) {
    return (
      <span className={`${moldura} flex justify-center bg-[#e9e9eb]`}>
        <Boneco grupo={exercicio.grupo} className={mini ? 'size-full object-cover' : 'aspect-square w-full max-w-64 object-contain'} />
      </span>
    )
  }

  return (
    <span className={`${moldura} grid gap-0.5 bg-white ${mostrar.length > 1 ? 'grid-cols-2' : ''}`}>
      {mostrar.map((caminho, i) => (
        <img
          key={caminho}
          src={caminho}
          alt={mini ? '' : `${exercicio.nome}${mostrar.length > 1 ? (i === 0 ? ': início' : ': fim') : ''}`}
          loading="lazy"
          onError={() => setQuebrada(true)}
          className={mini ? 'size-full object-cover' : 'max-h-72 w-full object-contain'}
        />
      ))}
    </span>
  )
}

// O arquivo salvo no banco precisa de um endereço temporário para aparecer na tela.
function ImagemEnviada({ arquivo, alt, className }: { arquivo: Blob; alt: string; className: string }) {
  const ligar = useCallback(
    (img: HTMLImageElement) => {
      const url = URL.createObjectURL(arquivo)
      img.src = url
      return () => URL.revokeObjectURL(url) // libera a memória ao sair
    },
    [arquivo],
  )
  return <img ref={ligar} alt={alt} className={className} />
}
