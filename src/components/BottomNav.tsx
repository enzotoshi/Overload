import { CalendarDays, ClipboardList, Dumbbell, History, Timer, TrendingUp } from 'lucide-react'
import { NavLink } from 'react-router'

// Lista de botões do menu. Para criar um botão novo, basta somar um item.
const itens = [
  { para: '/', rotulo: 'Treinos', Icone: ClipboardList },
  { para: '/semana', rotulo: 'Semana', Icone: CalendarDays },
  { para: '/progressao', rotulo: 'Progressão', Icone: TrendingUp },
  { para: '/hiit', rotulo: 'HIIT', Icone: Timer },
  { para: '/historico', rotulo: 'Histórico', Icone: History },
  { para: '/exercicios', rotulo: 'Exercícios', Icone: Dumbbell },
]

export default function BottomNav() {
  return (
    <nav aria-label="Principal" className="border-t border-borda bg-superficie pb-[env(safe-area-inset-bottom)]">
      <ul className="grid grid-cols-6">
        {itens.map(({ para, rotulo, Icone }) => (
          <li key={para}>
            <NavLink
              to={para}
              end={para === "/"}
              className={({ isActive }) =>
                `flex h-16 flex-col items-center justify-center gap-1 text-[0.6875rem] transition-colors active:bg-borda ${
                  isActive ? 'font-semibold text-destaque-claro' : 'text-suave hover:text-texto'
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
