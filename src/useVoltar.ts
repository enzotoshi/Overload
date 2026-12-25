import { useLocation, useNavigate } from 'react-router'

// Volta para a tela anterior (mantendo busca e filtros).
// Se você abriu este endereço direto, vai para a lista.
export function useVoltar() {
  const navigate = useNavigate()
  const { key } = useLocation()
  return () => (key === 'default' ? navigate('/exercicios', { replace: true }) : navigate(-1))
}
