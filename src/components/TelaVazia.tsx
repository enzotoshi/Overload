import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

// Aviso para quando ainda não há nada para mostrar.
type Props = {
  Icone: LucideIcon
  titulo: string
  texto: string
  children?: ReactNode // opcional: um botão ou link
}

export default function TelaVazia({ Icone, titulo, texto, children }: Props) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-12 text-center">
      <Icone aria-hidden="true" size={40} className="text-suave" />
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="max-w-[30ch] text-suave text-pretty">{texto}</p>
      {children}
    </div>
  )
}
