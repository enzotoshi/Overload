import { useVoltar } from '../useVoltar.ts'

export default function Voltar({ texto }: { texto: string }) {
  const voltar = useVoltar()
  return (
    <button type="button" onClick={voltar} className="mt-4 min-h-12 shrink-0 rounded-full text-suave active:bg-borda">
      {texto}
    </button>
  )
}
