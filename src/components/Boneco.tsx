import type { GrupoMuscular } from '../db.ts'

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

// Ilustração genérica: um boneco 3D com o músculo em destaque.
// As imagens são geradas por scripts/boneco3d/.
export default function Boneco({ grupo, className }: { grupo: GrupoMuscular; className?: string }) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}bonecos/${ARQUIVO[grupo]}.jpg`}
      alt={`Ilustração: ${grupo}`}
      loading="lazy"
      className={className}
    />
  )
}
