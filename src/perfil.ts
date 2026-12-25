// Suas preferências. São poucas, então ficam no localStorage.
export type Perfil = { series: number; min: number; max: number }

export const PADRAO: Perfil = { series: 3, min: 8, max: 12 }

export function perfilValido(p: unknown): p is Perfil {
  const { series, min, max } = (p ?? {}) as Perfil
  return [series, min, max].every(Number.isInteger) && series >= 1 && series <= 20 && min >= 1 && max >= min && max <= 999
}

export function lerPerfil(): Perfil {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem('perfil') ?? 'null')
    return perfilValido(salvo) ? salvo : PADRAO
  } catch {
    return PADRAO
  }
}

export const salvarPerfil = ({ series, min, max }: Perfil) => localStorage.setItem('perfil', JSON.stringify({ series, min, max }))
