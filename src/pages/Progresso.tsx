import { ChartLine } from 'lucide-react'
import Tela from '../components/Tela.tsx'
import TelaVazia from '../components/TelaVazia.tsx'

export default function Progresso() {
  return (
    <Tela titulo="Progresso">
      <TelaVazia
        Icone={ChartLine}
        titulo="Sem dados para o gráfico"
        texto="Depois de registrar treinos, você vê aqui a carga de cada exercício ao longo do tempo."
      />
    </Tela>
  )
}
