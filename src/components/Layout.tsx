import { useLayoutEffect, useRef } from 'react'
import { Outlet, useLocation } from 'react-router'
import BottomNav from './BottomNav.tsx'

// A moldura do app: a tela atual em cima (rola) e o menu fixo embaixo.
export default function Layout() {
  const areaRolavel = useRef<HTMLElement>(null)
  const { pathname } = useLocation()

  // Toda tela nova começa do topo.
  useLayoutEffect(() => {
    areaRolavel.current?.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col">
      <main
        ref={areaRolavel}
        className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-6"
      >
        {/* <Outlet /> é o espaço onde o React Router coloca a tela atual */}
        <Outlet />
      </main>
      <BottomNav />
    </div>
  )
}
