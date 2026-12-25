import { Outlet } from 'react-router'
import BottomNav from './BottomNav.tsx'

// A moldura do app: a tela atual em cima (rola) e o menu fixo embaixo.
export default function Layout() {
  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col">
      <main className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-6">
        {/* <Outlet /> é o espaço onde o React Router coloca a tela atual */}
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
