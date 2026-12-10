import { render } from '@testing-library/react'
import { Suspense } from 'react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { AppRoutes } from '../App'

export let currentLocation = ''
function Spy() {
  const l = useLocation()
  currentLocation = l.pathname + l.search
  return null
}

export function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Suspense fallback={<p>loading</p>}>
        <AppRoutes />
      </Suspense>
      <Spy />
    </MemoryRouter>,
  )
}
