import type { GrupoMuscular } from '../db.ts'

type Parte = 'ombros' | 'peito' | 'abdomen' | 'biceps' | 'antebraco' | 'pernas' | 'trapezio' | 'costas' | 'triceps' | 'gluteos' | 'panturrilhas'

const DESTAQUE: Record<GrupoMuscular, Parte[]> = {
  Peito: ['peito'],
  Costas: ['costas'],
  'Trapézio': ['trapezio'],
  Ombros: ['ombros'],
  'Bíceps': ['biceps'],
  'Tríceps': ['triceps'],
  'Antebraço': ['antebraco'],
  Pernas: ['pernas'],
  'Glúteos': ['gluteos'],
  Panturrilhas: ['panturrilhas'],
  'Abdômen': ['abdomen'],
  Cardio: ['peito', 'pernas', 'panturrilhas'],
  Outro: [],
}

const DE_COSTAS: GrupoMuscular[] = ['Costas', 'Trapézio', 'Tríceps', 'Glúteos', 'Panturrilhas']

// Ilustração genérica: um boneco feito de formas, com o músculo em destaque.
export default function Boneco({ grupo, className }: { grupo: GrupoMuscular; className?: string }) {
  const costas = DE_COSTAS.includes(grupo)
  const cor = (parte: Parte) => (DESTAQUE[grupo].includes(parte) ? 'fill-destaque' : 'fill-borda')
  const braco = cor(costas ? 'triceps' : 'biceps')

  return (
    <svg viewBox="0 0 64 100" role="img" aria-label={`Ilustração: ${grupo}`} className={className}>
      <circle cx="32" cy="9" r="7" className="fill-borda" />
      <path d="M27 17h10l7 5H20z" className={cor('trapezio')} />
      <rect x="11" y="22" width="10" height="10" rx="5" className={cor('ombros')} />
      <rect x="43" y="22" width="10" height="10" rx="5" className={cor('ombros')} />
      <rect x="22" y="23" width="20" height="14" rx="3" className={cor(costas ? 'costas' : 'peito')} />
      <rect x="24" y="38" width="16" height="13" rx="3" className={cor(costas ? 'costas' : 'abdomen')} />
      <rect x="10" y="33" width="8" height="14" rx="4" className={braco} />
      <rect x="46" y="33" width="8" height="14" rx="4" className={braco} />
      <rect x="8" y="48" width="7" height="16" rx="3.5" className={cor('antebraco')} />
      <rect x="49" y="48" width="7" height="16" rx="3.5" className={cor('antebraco')} />
      <rect x="23" y="52" width="18" height="9" rx="4" className={cor(costas ? 'gluteos' : 'pernas')} />
      <rect x="22" y="62" width="9" height="17" rx="4" className={cor('pernas')} />
      <rect x="33" y="62" width="9" height="17" rx="4" className={cor('pernas')} />
      <rect x="23" y="80" width="7" height="18" rx="3.5" className={cor('panturrilhas')} />
      <rect x="34" y="80" width="7" height="18" rx="3.5" className={cor('panturrilhas')} />
    </svg>
  )
}
