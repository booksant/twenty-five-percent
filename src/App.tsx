import { RouterProvider } from 'react-router-dom'
import { PinGate } from '@/components/PinGate'
import { router } from './router'

export default function App() {
  return (
    <PinGate>
      <RouterProvider router={router} />
    </PinGate>
  )
}
