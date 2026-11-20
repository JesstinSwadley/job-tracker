import React, { useState } from 'react'
import {
  JOB_SOURCES,
  WORK_ARRANGEMENTS,
  type CreateJobInput,
} from '../../types'

export type { CreateJobInput }

export interface CreateJobOptions {
	openNotes?: boolean
}

interface CreateJobFormProps {
	onSubmit: (input: CreateJobInput, options?: CreateJobOptions) => void | Promise<void>
	onCancel?: () => void
}

const CreateJobForm = ({ onSubmit, onCancel }: CreateJobFormProps) => {
	const [company, setCompany] = useState('')
	const [title, setTitle] = useState('')
	const [location, setLocation] = useState('')
	const [workArrangement, setWorkArrangement] = useState('')
	const [source, setSource] = useState('')
	const [applicationPlatform, setApplicationPlatform] = useState('')
	const [url, setUrl] = useState('')
	const [datePosted, setDatePosted] = useState('')

	const buildPayload = (): CreateJobInput | null => {
		const trimmedCompany = company.trim()
		const trimmedTitle = title.trim()

		if (!trimmedCompany || !trimmedTitle) {
			return null
		}

		return {
			company: trimmedCompany,
			title: trimmedTitle,
			location: location.trim(),
			work_arrangement: workArrangement,
			source,
			application_platform: applicationPlatform.trim(),
			url: url.trim(),
			date_posted: datePosted
		}
	}

	const resetForm = () => {
		setCompany('')
		setTitle('')
		setLocation('')
		setWorkArrangement('')
		setSource('')
		setApplicationPlatform('')
		setUrl('')
		setDatePosted('')
 	}

	const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
		e.preventDefault()

		const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
		const isOpenNotes = submitter?.value === 'openNotes'

		const payload = buildPayload()
		if (!payload) return

		onSubmit(payload, isOpenNotes ? { openNotes: true } : undefined)

		resetForm()
	}

	const handleCreateAndOpenNotes = () => {
		const payload = buildPayload()

		if (!payload) return

		onSubmit(payload, { openNotes: true })
		
		resetForm()
	}

	const inputClasses = 'w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-colors'
	
	const labelClasses = 'block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5'

	return (
		<form
			onSubmit={handleSubmit}
			className='space-y-5'>
				<div>
					<label 
						htmlFor="company"
						className={labelClasses}>
							Company <span className='text-rose-500'>*</span>
					</label>

					<input 
						id='company'
						type="text" 
						value={company}
						placeholder='e.g. Stripe, Linear'
						required
						onChange={(e) => setCompany(e.target.value)}
						className={inputClasses} />
				</div>

				<div>
					<label 
						htmlFor="title"
						className={labelClasses}>
							Title <span className='text-rose-500'>*</span>
					</label>

					<input
						id='title' 
						type="text"
						value={title}
						placeholder='e.g. Senior Backend Engineer'
						required
						onChange={(e) => setTitle(e.target.value)}
						className={inputClasses} />
				</div>

				<div>
					<label 
						htmlFor="location"
						className={labelClasses}>
							Location
					</label>

					<input 
						id='location'
						type="text"
						value={location}
						placeholder='e.g. San Francisco, CA'
						onChange={(e) => setLocation(e.target.value)}
						className={inputClasses} />
				</div>

				<div>
					<label 
						htmlFor="work-arrangement"
						className={labelClasses}>
							Work Arrangement
					</label>

					<select 
						id='work-arrangement'
						value={workArrangement}
						onChange={(e) => setWorkArrangement(e.target.value)}
						className={inputClasses}>
							<option value="">Select Arrangement</option>

							{WORK_ARRANGEMENTS.map((arrangement) => (
								<option 
									key={arrangement}
									value={arrangement}>
										{arrangement}
								</option>
							))}
					</select>
				</div>

				<div>
					<label 
						htmlFor="source"
						className={labelClasses}>
							Discovery Source
					</label>

					<select 
						id='source'
						value={source}
						onChange={(e) => setSource(e.target.value)}
						className={inputClasses}>
							<option value="">Select Source</option>

							{JOB_SOURCES.map((source) => (
								<option 
									key={source}
									value={source}>
										{source}
								</option>
							))}
					</select>
				</div>

				<div>
					<label 
						htmlFor="application-platform"
						className={labelClasses}>
							Application Platform
					</label>

					<input 
						id='application-platform'
						type="text" 
						value={applicationPlatform}
						placeholder='e.g. Greenhouse, Lever, Workday, LinkedIn'
						onChange={(e) => setApplicationPlatform(e.target.value)}
						className={inputClasses} />
				</div>

				<div>
					<label 
						htmlFor="url"
						className={labelClasses}>
							Job Posting URL
					</label>

					<input 
						id='url'
						type='url'
						value={url}
						placeholder='https://...'
						onChange={(e) => setUrl(e.target.value)}
						className={inputClasses} />
				</div>

				<div>
					<label 
						htmlFor="date-posted"
						className={labelClasses}>
							Date Posted
					</label>

					<input 
						id='date-posted'
						type='date'
						value={datePosted}
						onChange={(e) => setDatePosted(e.target.value)}
						className={inputClasses} />
				</div>

				<div
					className='flex items-center justify-end gap-2.5 flex-wrap pt-2'>
						{onCancel && (
							<button
								type='button'
								onClick={onCancel}
								className='px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate -300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer'>
									Cancel
							</button>
						)}

						<button
							type='submit'
							value='openNotes'
							className="px-4 py-2 text-sm font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer" >
								Add &amp; Open Notes
						</button>

						<button
							type='submit'
							value='addOnly'
							className="w-full sm:w-auto px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg shadow-xs transition-colors cursor-pointer" >
								Add Job
						</button>
				</div>
		</form>
	)
}

export default CreateJobForm