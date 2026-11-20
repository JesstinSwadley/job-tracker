import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import type { CreateJobInput } from '../../types'
import CreateJobForm from './CreateJobForm'

describe('CreateJobForm', () => {
	it('renders only the 8 discovery fields', () => {
		render(<CreateJobForm onSubmit={vi.fn()} />)

		expect(screen.getByLabelText(/company/i)).toBeDefined()
		expect(screen.getByLabelText(/^title/i)).toBeDefined()
		expect(screen.getByLabelText(/location/i)).toBeDefined()
		expect(screen.getByLabelText(/work arrangement/i)).toBeDefined()
		expect(screen.getByLabelText(/discovery source/i)).toBeDefined()
		expect(screen.getByLabelText(/application platform/i)).toBeDefined()
		expect(screen.getByLabelText(/job posting url/i)).toBeDefined()
		expect(screen.getByLabelText(/date posted/i)).toBeDefined()

		expect(screen.queryByLabelText(/^stage/i)).toBeNull()
		expect(screen.queryByLabelText(/^status/i)).toBeNull()
		expect(screen.queryByLabelText(/interview round/i)).toBeNull()
		expect(screen.queryByLabelText(/date found/i)).toBeNull()
		expect(screen.queryByLabelText(/date assessed/i)).toBeNull()
		expect(screen.queryByLabelText(/date applied/i)).toBeNull()
		expect(screen.queryByLabelText(/resume url/i)).toBeNull()
		expect(screen.queryByLabelText(/cover letter url/i)).toBeNull()
		expect(screen.queryByLabelText(/notes/i)).toBeNull()
	})

	it('submits the 8 discovery fields, trims whitespace, and resets the form', () => {
		const handleSubmit = vi.fn()
		render(<CreateJobForm onSubmit={handleSubmit} />)

		const companyInput = screen.getByLabelText(/company/i) as HTMLInputElement
		const titleInput = screen.getByLabelText(/^title/i) as HTMLInputElement
		const sourceSelect = screen.getByLabelText(/discovery source/i) as HTMLSelectElement
		const datePostedInput = screen.getByLabelText(/date posted/i) as HTMLInputElement

		fireEvent.change(companyInput, { target: { value: '  Cloudflare  ' } })
		fireEvent.change(titleInput, { target: { value: '  Distributed Systems Engineer  ' } })
		fireEvent.change(screen.getByLabelText(/location/i), { target: { value: 'Austin, TX' } })
		fireEvent.change(screen.getByLabelText(/work arrangement/i), { target: { value: 'Remote' } })
		fireEvent.change(sourceSelect, { target: { value: 'Referral' } })
		fireEvent.change(screen.getByLabelText(/application platform/i), {
			target: { value: 'Greenhouse' },
		})
		fireEvent.change(screen.getByLabelText(/job posting url/i), {
			target: { value: 'https://boards.greenhouse.io/cloudflare/jobs/123' },
		})
		fireEvent.change(datePostedInput, { target: { value: '2026-11-17' } })

		fireEvent.click(screen.getByRole('button', { name: /^add job$/i }))

		const expectedPayload: CreateJobInput = {
			company: 'Cloudflare',
			title: 'Distributed Systems Engineer',
			location: 'Austin, TX',
			work_arrangement: 'Remote',
			source: 'Referral',
			application_platform: 'Greenhouse',
			url: 'https://boards.greenhouse.io/cloudflare/jobs/123',
			date_posted: '2026-11-17',
		}

		expect(handleSubmit).toHaveBeenCalledTimes(1)
		expect(handleSubmit).toHaveBeenCalledWith(expectedPayload)
		expect(companyInput.value).toBe('')
		expect(titleInput.value).toBe('')
		expect(sourceSelect.value).toBe('')
		expect(datePostedInput.value).toBe('')
	})

	it('triggers openNotes option when clicking Add & Open Notes', () => {
		const handleSubmit = vi.fn()
		render(<CreateJobForm onSubmit={handleSubmit} />)

		fireEvent.change(screen.getByLabelText(/company/i), { target: { value: 'Stripe' } })
		fireEvent.change(screen.getByLabelText(/^title/i), { target: { value: 'Platform Engineer' } })

		fireEvent.click(screen.getByRole('button', { name: /add & open notes/i }))

		expect(handleSubmit).toHaveBeenCalledTimes(1)
		expect(handleSubmit).toHaveBeenCalledWith(
			{
				company: 'Stripe',
				title: 'Platform Engineer',
				location: '',
				work_arrangement: '',
				source: '',
				application_platform: '',
				url: '',
				date_posted: '',
			},
			{ openNotes: true }
		)
	})

	it('does not submit when company or title is blank or whitespace only', () => {
		const handleSubmit = vi.fn()
		render(<CreateJobForm onSubmit={handleSubmit} />)

		fireEvent.change(screen.getByLabelText(/company/i), { target: { value: '   ' } })
		fireEvent.change(screen.getByLabelText(/^title/i), { target: { value: 'Software Engineer' } })
		fireEvent.click(screen.getByRole('button', { name: /^add job$/i }))
		fireEvent.click(screen.getByRole('button', { name: /add & open notes/i }))

		fireEvent.change(screen.getByLabelText(/company/i), { target: { value: 'Stripe' } })
		fireEvent.change(screen.getByLabelText(/^title/i), { target: { value: '   ' } })
		fireEvent.click(screen.getByRole('button', { name: /^add job$/i }))

		expect(handleSubmit).not.toHaveBeenCalled()
	})
})