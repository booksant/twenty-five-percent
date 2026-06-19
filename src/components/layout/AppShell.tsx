import { Outlet } from 'react-router-dom'
import { BottomTabBar } from './BottomTabBar'

export function AppShell() {
  return (
    <div className="flex min-h-dvh flex-col bg-base">
      <main className="flex-1 overflow-y-auto pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <BottomTabBar />
    </div>
  )
}
