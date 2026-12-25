import type { ReactNode } from 'react'

// Título + conteúdo. "Props" são os dados que a tela entrega para o componente.
type Props = {
  titulo: string
  children: ReactNode
}

export default function Tela({ titulo, children }: Props) {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{titulo}</h1>
      {children}
    </>
  )
}
