import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import JobDrawer from './JobDrawer'

describe('JobDrawer', () => {
	it('renders nothing when isOpen is false', () => {
		render(
			<JobDrawer isOpen={false} title="Add New Job" onClose={vi.fn()}>
				<p>Form content</p>
			</JobDrawer>
		)

		expect(screen.queryByRole('dialog')).toBeNull()
		expect(screen.queryByText('Form content')).toBeNull()
	})

	it('renders title, subtitle, and children inside an accessible dialog when open', () => {
		render(
			<JobDrawer
				isOpen={true}
				title="Edit Job"
				subtitle="Stripe — Backend Engineer"
				onClose={vi.fn()}>
					<p>Drawer body content</p>
			</JobDrawer>
		)

		const dialog = screen.getByRole('dialog')
		expect(dialog).toBeDefined()
		expect(dialog.getAttribute('aria-modal')).toBe('true')
		expect(screen.getByRole('heading', { name: /edit job/i })).toBeDefined()
		expect(screen.getByText(/stripe — backend engineer/i)).toBeDefined()
		expect(screen.getByText('Drawer body content')).toBeDefined()
	})

	it('calls onClose via close button, backdrop click, or Escape key without closing on panel click', () => {
		const handleClose = vi.fn()
		render(
			<JobDrawer isOpen={true} title="Add New Job" onClose={handleClose}>
				<button type="button">Inside Action</button>
			</JobDrawer>
		)

		// Clicking inside the drawer panel should not dismiss it
		fireEvent.click(screen.getByRole('button', { name: /inside action/i }))
		expect(handleClose).not.toHaveBeenCalled()

		// Clicking the close button dismisses
		fireEvent.click(screen.getByRole('button', { name: /close drawer/i }))
		expect(handleClose).toHaveBeenCalledTimes(1)

		// Clicking the backdrop dismisses
		fireEvent.click(screen.getByTestId('job-drawer-backdrop'))
		expect(handleClose).toHaveBeenCalledTimes(2)

		// Pressing Escape dismisses
		fireEvent.keyDown(document, { key: 'Escape' })
		expect(handleClose).toHaveBeenCalledTimes(3)
	})

	it('renders Notes header button with count when onOpenNotes is provided', () => {
		const handleOpenNotes = vi.fn()
		const { rerender } = render(
		<JobDrawer
			isOpen={true}
			title="Edit Job"
			notesCount={4}
			onOpenNotes={handleOpenNotes}
			onClose={vi.fn()}
		>
			<div>Body</div>
		</JobDrawer>
		)

		const notesBtn = screen.getByRole('button', { name: /^notes \(4\)$/i })
		fireEvent.click(notesBtn)
		expect(handleOpenNotes).toHaveBeenCalledTimes(1)

		rerender(
		<JobDrawer
			isOpen={true}
			title="Edit Job"
			notesCount={0}
			onOpenNotes={handleOpenNotes}
			onClose={vi.fn()}
		>
			<div>Body</div>
		</JobDrawer>
		)

		expect(screen.getByRole('button', { name: /^notes$/i })).toBeDefined()
	})
})