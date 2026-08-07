import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from '../../src/App'
import { token } from './fixtures/template-fixture'

/**
 * Template-maintenance-only. The uninitialized App Shell must still carry its placeholders,
 * which is exactly what `$initialize-project` replaces, so this assertion cannot survive initialization.
 */
describe('template app shell placeholders', () => {
  it('renders the uninitialized name and description placeholders', () => {
    render(<App />)
    expect(screen.getByRole('heading', { level: 1, name: token('APP_NAME') })).toBeInTheDocument()
    expect(screen.getByText(token('APP_DESCRIPTION'))).toBeInTheDocument()
    expect(screen.getByText('$initialize-project')).toBeInTheDocument()
  })
})
