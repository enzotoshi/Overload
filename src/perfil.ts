// Seu perfil e suas preferências. São poucos dados, então ficam no localStorage.
export type Perfil = {
  series: number
  min: number // faixa de repetições, vale para todos os treinos
  max: number
  nome?: string
  objetivo?: string
  altura?: number // cm
  foto?: string // imagem pequena em texto (data URL)
}

export const PADRAO: Perfil = { series: 3, min: 8, max: 12 }

export const alturaValida = (altura: number) => Number.isInteger(altura) && altura >= 50 && altura <= 250

export function perfilValido(p: unknown): p is Perfil {
  const { series, min, max, nome, objetivo, altura, foto } = (p ?? {}) as Perfil
  const texto = (v: unknown) => v === undefined || typeof v === 'string'
  return (
    [series, min, max].every(Number.isInteger) &&
    series >= 1 && series <= 20 && min >= 1 && max >= min && max <= 999 &&
    texto(nome) && texto(objetivo) &&
    (altura === undefined || alturaValida(altura)) &&
    (foto === undefined || /^data:image\/(jpeg|png|webp);base64,/.test(foto))
  )
}

export function lerPerfil(): Perfil {
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem('perfil') ?? 'null')
    return perfilValido(salvo) ? salvo : PADRAO
  } catch {
    return PADRAO
  }
}

export const salvarPerfil = (perfil: Perfil) => localStorage.setItem('perfil', JSON.stringify(perfil))
