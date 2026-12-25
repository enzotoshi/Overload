import { useLiveQuery } from 'dexie-react-hooks'
import { ImagePlus } from 'lucide-react'
import { useState, type ChangeEvent } from 'react'
import { db } from '../db.ts'

const TIPOS = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
const LIMITE_MB = 8

export default function EnviarImagem({ exercicioId }: { exercicioId: number }) {
  const tem = useLiveQuery(async () => Boolean(await db.imagens.get(exercicioId)), [exercicioId])
  const [erro, setErro] = useState('')

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = '' // permite escolher o mesmo arquivo de novo
    if (!arquivo) return
    if (!TIPOS.includes(arquivo.type)) return setErro('Use uma imagem JPG, PNG, WebP ou um GIF.')
    if (arquivo.size > LIMITE_MB * 1024 * 1024) return setErro(`A imagem passa de ${LIMITE_MB} MB. Escolha uma menor.`)
    try {
      await db.imagens.put({ exercicioId, arquivo })
      setErro('')
    } catch {
      setErro('Não foi possível salvar a imagem. Talvez falte espaço no aparelho.')
    }
  }

  return (
    <div className="mt-3 flex shrink-0 flex-col items-center gap-1">
      <label className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-superficie focus-within:outline-2 focus-within:outline-destaque-claro active:bg-borda">
        <ImagePlus aria-hidden="true" size={20} />
        {tem ? 'Trocar minha imagem' : 'Enviar minha imagem ou GIF'}
        <input type="file" accept={TIPOS.join(',')} onChange={escolher} className="sr-only" />
      </label>
      {tem && (
        <button type="button" onClick={() => db.imagens.delete(exercicioId)} className="min-h-11 rounded-full px-4 text-suave active:bg-borda">
          Remover minha imagem
        </button>
      )}
      {erro && (
        <p role="alert" className="text-center text-erro">
          {erro}
        </p>
      )}
    </div>
  )
}
