import { ChartLine, ClipboardList, Dumbbell, History } from 'lucide-react'
import { NavLink } from 'react-router'

// Lista de botões do menu. Para criar um botão novo, basta somar um item.
const itens = [
  { para: '/', rotulo: 'Treinos', Icone: ClipboardList },
  { para: '/historico', rotulo: 'Histórico', Icone: History },
  { para: '/progresso', rotulo: 'Progresso', Icone: ChartLine },
  { para: '/exercicios', rotulo: 'Exercícios', Icone: Dumbbell },
]

export default function BottomNav() {
  return (
    <nav aria-label="Principal" className="border-t border-borda bg-superficie pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-4">
        {itens.map(({ para, rotulo, Icone }) => (
          <li key={para}>
            <NavLink
              to={para}
              end={para === "/"}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 text-xs transition-colors active:bg-borda ${
                  isActive ? 'font-semibold text-destaque' : 'text-suave hover:text-texto'
                }`
              }
            >
              <Icone aria-hidden="true" size={24} />
              {rotulo}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
