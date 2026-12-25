import type { Equipamento, GrupoMuscular } from '../db.ts'

// Nome do arquivo de cada grupo em public/bonecos/ (sem acentos).
const ARQUIVO: Record<GrupoMuscular, string> = {
  Peito: 'peito',
  Costas: 'costas',
  'Trapézio': 'trapezio',
  Ombros: 'ombros',
  'Bíceps': 'biceps',
  'Tríceps': 'triceps',
  'Antebraço': 'antebraco',
  Pernas: 'pernas',
  'Glúteos': 'gluteos',
  Panturrilhas: 'panturrilhas',
  'Abdômen': 'abdomen',
  Cardio: 'cardio',
  Outro: 'outro',
}

const APARELHO: Record<Equipamento, string> = {
  Barra: 'barra',
  Halter: 'halter',
  Polia: 'polia',
  'Máquina': 'maquina',
  Smith: 'smith',
  'Peso corporal': 'livre',
  'Elástico': 'elastico',
  Kettlebell: 'kettlebell',
  Outro: 'livre',
}

// Ilustração genérica: um boneco 3D com o músculo em destaque.
// As imagens são geradas por scripts/boneco3d/.
type Props = { grupo: GrupoMuscular; equipamento: Equipamento; className?: string }

export default function Boneco({ grupo, equipamento, className }: Props) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}bonecos/${ARQUIVO[grupo]}-${APARELHO[equipamento]}.jpg`}
      alt={`Ilustração: ${grupo}, ${equipamento}`}
      loading="lazy"
      className={className}
    />
  )
}
