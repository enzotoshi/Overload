import { Link } from 'react-router'

// As duas abas de um exercício. A escolhida fica no endereço (?aba=estatisticas).
export default function Abas({ estatisticas }: { estatisticas: boolean }) {
  const aba = (ativa: boolean) =>
    `flex min-h-11 flex-1 items-center justify-center rounded-full ${ativa ? 'bg-destaque font-semibold text-fundo' : 'text-suave'}`
  return (
    <nav aria-label="Seções do exercício" className="mt-4 flex shrink-0 gap-1 rounded-full bg-superficie p-1">
      <Link to="?" replace className={aba(!estatisticas)} aria-current={!estatisticas ? 'page' : undefined}>
        Sobre
      </Link>
      <Link to="?aba=estatisticas" replace className={aba(estatisticas)} aria-current={estatisticas ? 'page' : undefined}>
        Estatísticas
      </Link>
    </nav>
  )
}
