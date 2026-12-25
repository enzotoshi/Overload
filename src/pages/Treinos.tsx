import { ClipboardList } from 'lucide-react'
import { Link } from 'react-router'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'
import { botaoPrincipal } from '../estilos.ts'

export default function Treinos() {
  return (
    <Tela titulo="Treinos">
      <TelaVazia
        Icone={ClipboardList}
        titulo="Nenhum treino ainda"
        texto="Seus treinos A, B e C vão aparecer aqui. Primeiro, cadastre os exercícios."
      >
        <Link
          to="/exercicios"
          className={botaoPrincipal}
        >
          Ir para Exercícios
        </Link>
      </TelaVazia>
    </Tela>
  )
}
