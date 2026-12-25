import { History } from 'lucide-react'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'

export default function Historico() {
  return (
    <Tela titulo="Histórico">
      <TelaVazia
        Icone={History}
        titulo="Nenhum treino feito"
        texto="Cada sessão que você registrar vai aparecer aqui, com a data."
      />
    </Tela>
  )
}
