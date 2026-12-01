import { useEffect, useMemo, useState } from 'react'
import {
	JOB_STAGES,
	JOB_STATUSES,
	type AssessmentScores,
	type CreateJobInput,
	type Job,
	type UpdateJobInput,
} from './types'

import { createJob, deleteJob, fetchJobs, updateJob } from './api/jobs'
import { fetchAssessment, saveAssessment } from './api/assessments'
import { createJobNote } from './api/notes'

import CreateJobForm, { type CreateJobOptions } from './components/jobs/CreateJobForm'
import JobList from './components/jobs/JobList'
import UpdateJobForm from './components/jobs/UpdateJobForm'
import DeleteJobModal from './components/jobs/DeleteJobModal'
import AssessmentModal from './components/assessments/AssessmentModal'
import JobNotesModal from './components/notes/JobNotesModal'
import JobDrawer from './components/jobs/JobDrawer'

const STATUS_TABS = ['All', ...JOB_STATUSES]
const STAGE_TABS = ['All', ...JOB_STAGES]

function toUpdateInput(job: Job): UpdateJobInput {
	return {
		company: job.company,
		title: job.title,
		location: job.location,
		work_arrangement: job.work_arrangement,
		source: job.source,
		application_platform: job.application_platform,
		url: job.url,
		stage: job.stage,
		interview_round: job.interview_round,
		status: job.status,
		date_posted: job.date_posted,
		date_found: job.date_found,
		date_assessed: job.date_assessed,
		date_applied: job.date_applied,
		resume_url: job.resume_url,
		cover_letter_url: job.cover_letter_url,
		notes: job.notes,
	}
}

const App = () => {
	const [jobs, setJobs] = useState<Job[]>([])
	const [loading, setLoading] = useState(true)
	const [isCreatingJob, setIsCreatingJob] = useState(false)
	const [editingJob, setEditingJob] = useState<Job | null>(null)
	const [deletingJob, setDeletingJob] = useState<Job | null>(null)

	const [assessingJob, setAssessingJob] = useState<Job | null>(null)
	const [loadingAssessment, setLoadingAssessment] = useState(false)

	const [notesJob, setNotesJob] = useState<Job | null>(null)
	const [initialScores, setInitialScores] = useState<AssessmentScores | null>(null)
	const [error, setError] = useState<string | null>(null)

	const [selectedStatus, setSelectedStatus] = useState('All')
	const [selectedStage, setSelectedStage] = useState('All')
	const [searchQuery, setSearchQuery] = useState('')

	useEffect(() => {
		const loadJobs = async () => {
			try {
				const data = await fetchJobs()
				setJobs(data)
			} catch (err) {
				setError(err instanceof Error ? err.message : 'An error occurred')
			} finally {
				setLoading(false)
			}
		}

		loadJobs()
	}, [])

	const activeEditingJob = useMemo(() => {
		if (!editingJob) return null
		return jobs.find((j) => j.id === editingJob.id) ?? editingJob
	}, [jobs, editingJob])

	const handleOpenCreateDrawer = () => {
		setEditingJob(null)
		setIsCreatingJob(true)
	}

	const handleOpenEditDrawer = (job: Job) => {
		setIsCreatingJob(false)
		setEditingJob(job)
	}

	const handleCloseDrawer = () => {
		setIsCreatingJob(false)
		setEditingJob(null)
	}

	const handleCreateJob = async (input: CreateJobInput, options?: CreateJobOptions) => {
		setError(null)

		try {
			const newJob = await createJob(input)
			const hydratedJob: Job = { ...newJob, notes_count: newJob.notes_count ?? 0 }

			setJobs((prev) => [hydratedJob, ...prev])
			setIsCreatingJob(false)

			if (options?.openNotes) {
				setNotesJob(hydratedJob)
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred')
		}
	}

	const handleUpdateJob = async (input: UpdateJobInput) => {
		if (!editingJob) return
		
		setError(null)

		try {
			const updatedJob = await updateJob(editingJob.id, input)
				setJobs(
					(prev) => prev.map((j) => j.id === updatedJob.id ? {
						...updatedJob,
						assessment_total_score: updatedJob.assessment_total_score ?? j.assessment_total_score,
						assessment_recommendation: updatedJob.assessment_recommendation || j.assessment_recommendation,
						notes_count: updatedJob.notes_count ?? j.notes_count,
					} : j)
				)
			setEditingJob(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred')
		}
	}

	const handleQuickUpdate = async (job: Job, patch: Partial<Job>) => {
		setError(null)
		const optimisticJob: Job = { ...job, ...patch }

		// Optimistically update card controls so selects/inputs feel instant
		setJobs((prev) => prev.map((j) => (j.id === job.id ? optimisticJob : j)))

		try {
		const updatedJob = await updateJob(job.id, toUpdateInput(optimisticJob))
			setJobs(
				(prev) => prev.map((j) =>j.id === updatedJob.id ? {
						...updatedJob,
						assessment_total_score: updatedJob.assessment_total_score ?? j.assessment_total_score,
						assessment_recommendation: updatedJob.assessment_recommendation || j.assessment_recommendation,
						notes_count: updatedJob.notes_count ?? j.notes_count,
					}: j
				)
			)
		} catch (err) {
			setJobs((prev) => prev.map((j) => (j.id === job.id ? job : j)))
			setError(err instanceof Error ? err.message : 'Failed to update job')
		}
	}

	const handleDeleteJob = async (id: number) => {
		setError(null)
		
		try {
			await deleteJob(id)
			setJobs((prev) => prev.filter((j) => j.id !== id))
			setDeletingJob(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred')
		}
	}

	const handleOpenAssess = async (job: Job) => {
		setError(null)
		setAssessingJob(job)
		setInitialScores(null)
		setLoadingAssessment(true)

		try {
			const data = await fetchAssessment(job.id)

			if (data) {
				setInitialScores({
					career_alignment: data.career_alignment,
					experience_match: data.experience_match,
					technical_alignment: data.technical_alignment,
					compensation_score: data.compensation_score,
					work_arrangement_score: data.work_arrangement_score,
					geographic_alignment: data.geographic_alignment,
					growth_value: data.growth_value,
				})
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Failed to load assessment')
		} finally {
			setLoadingAssessment(false)
		}
	}

	const handleSaveAssessment = async (scores: AssessmentScores, note: string) => {
		if (!assessingJob) return
		setError(null)

		try {
		const saved = await saveAssessment(assessingJob.id, scores)
		const trimmedNote = note.trim()
		const today = new Date().toISOString().slice(0, 10)
		
		let addedNote = false

		if (trimmedNote) {
			await createJobNote(assessingJob.id, {
				section: 'Assessment',
				interview_round: 0,
				content: trimmedNote,
			})

			addedNote = true
		}

		setJobs((prev) =>
			prev.map(
				(j) => j.id === assessingJob.id ? {
					...j,
					stage: j.stage === 'Search' ? 'Assessment' : j.stage,
					date_assessed: j.date_assessed || today,
					assessment_total_score: saved.total_score,
					assessment_recommendation: saved.recommendation,
					notes_count: (j.notes_count ?? 0) + (addedNote ? 1 : 0),
				} : j
			)
		)

		setAssessingJob(null)
		setInitialScores(null)
		} catch (err) {
			setError(err instanceof Error ? err.message : 'An error occurred')
		}
	}

	const handleNotesCountChange = (jobId: number, count: number) => {
		setJobs((prev) => 
			prev.map((j) => (j.id === jobId ? { ...j, notes_count: count}: j))
		)
	}

	// Filter pipeline (Status + Stage + Search)
	const filteredJobs = useMemo(() => {
		const query = searchQuery.toLowerCase()

		return jobs.filter((job) => {
			const matchesStatus = selectedStatus === 'All' || job.status === selectedStatus
			const matchesStage = selectedStage === 'All' || job.stage === selectedStage
			const matchesQuery =
				!query ||
				job.company.toLowerCase().includes(query) ||
				job.title.toLowerCase().includes(query) ||
				(job.location && job.location.toLowerCase().includes(query)) ||
				(job.source && job.source.toLowerCase().includes(query))

			return matchesStatus && matchesStage && matchesQuery
		})
	}, [jobs, selectedStatus, selectedStage, searchQuery])

	// Metric summaries
	const metrics = useMemo(() => {
		return {
			total: jobs.length,
			active: jobs.filter((j) => j.status === 'Active').length,
			interviewing: jobs.filter((j) => j.status === 'Active' && j.stage === 'Interviewing').length,
			priority: jobs.filter((j) => j.assessment_recommendation === 'Apply - Priority').length,
		}
	}, [jobs])

	return (
		<main className="min-h-screen bg-slate-50 py-10 px-4 sm:px-6 lg:px-8 font-sans">
			<div className="max-w-5xl mx-auto space-y-8">
				{/* Header Section */}
				<header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
					<div>
						<div className="flex items-center gap-2.5">
							<span className="flex h-3 w-3 relative">
								<span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
								<span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
							</span>
							<h1 className="text-2xl font-bold tracking-tight text-slate-900">Job Tracker</h1>
						</div>
						<p className="mt-1 text-sm text-slate-500">
							Track applications, evaluate fit with the rubric engine, and log interview notes.
						</p>
					</div>

					{/* Metric Cards & Primary Action */}
					<div className="flex items-center gap-2.5 flex-wrap">
						<div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-center shadow-xs">
							<span className="block text-xs font-medium text-slate-500 uppercase tracking-wider">Total</span>
							<span className="text-lg font-bold text-slate-900">{metrics.total}</span>
						</div>
						
						<div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-center shadow-xs">
							<span className="block text-xs font-medium text-blue-600 uppercase tracking-wider">Active</span>
							<span className="text-lg font-bold text-blue-600">{metrics.active}</span>
						</div>

						<div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-center shadow-xs">
							<span className="block text-xs font-medium text-indigo-600 uppercase tracking-wider">Interviews</span>
							<span className="text-lg font-bold text-indigo-600">{metrics.interviewing}</span>
						</div>
						
						<div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2 text-center shadow-xs">
							<span className="block text-xs font-medium text-emerald-600 uppercase tracking-wider">
								Priority
							</span>

							<span className="text-lg font-bold text-emerald-600">	
								{metrics.priority}
							</span>
						</div>

						<button
							type='button'
							onClick={handleOpenCreateDrawer}
							className='px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-lg shadow-xs transition-colors cursor-pointer'>
								+ Add Job
						</button>
					</div>
				</header>

				{/* Error Banner */}
				{error && (
					<div className="rounded-lg bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-center justify-between shadow-xs">
						<div className="flex items-center gap-2">
							<span 
								className="font-semibold">
									Error:
							</span>

							<span>
								{error}
							</span>
						</div>

						<button
							type="button"
							onClick={() => setError(null)}
							className="text-red-500 hover:text-red-700 font-bold ml-4">
								✕
						</button>
					</div>
				)}

				{/* Tracked Applications Section */}
				<section className="bg-white rounded-xl shadow-xs border border-slate-200/90 overflow-hidden">
					{/* Filter & Search Toolbar */}
					<div className="p-6 border-b border-slate-100 space-y-4">
						<div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
							<div>
								<h2 
									className="text-base font-semibold text-slate-900">
										Tracked Applications ({filteredJobs.length})
								</h2>
								<p 
									className="text-xs text-slate-500 mt-0.5">
										Viewing {filteredJobs.length} of {jobs.length} total entries
								</p>
							</div>

							<div className="w-full sm:w-64">
								<input
									type="text"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="Search company, title, location, source..."
									className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:bg-white transition-colors"/>
							</div>
						</div>

						{/* Stage Filter Tabs */}
						<div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
							<span 
								className="text-slate-400 font-medium mr-1">
									Stage:
							</span>

							{STAGE_TABS.map((tab) => {
								const isActive = selectedStage === tab

								return (
									<button
										key={tab}
										type="button"
										onClick={() => setSelectedStage(tab)}
										className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
										isActive
											? 'bg-blue-600 text-white'
											: 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
										}`}>
											{tab}
									</button>
								)
							})}
						</div>

						{/* Status Filter Tabs */}
						<div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
							<span 
								className="text-slate-400 font-medium mr-1">
									Status:
							</span>

							{STATUS_TABS.map((tab) => {
								const isActive = selectedStatus === tab
								return (
									<button
										key={tab}
										type="button"
										onClick={() => setSelectedStatus(tab)}
										className={`px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
										isActive
											? 'bg-slate-900 text-white'
											: 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
										}`}>
											{tab}
									</button>
								)
							})}
						</div>
					</div>

					{/* Applications List */}
					<div className="p-6">
						{loading ? (
							<div className="py-12 text-center text-slate-400 text-sm">
								<p>Loading jobs...</p>
							</div>
						) : (
							<JobList
								jobs={filteredJobs}
								onEdit={handleOpenEditDrawer}
								onDelete={setDeletingJob}
								onAssess={handleOpenAssess}
								onOpenNotes={setNotesJob}
								onQuickUpdate={handleQuickUpdate} />
						)}
					</div>
				</section>
			</div>

			{/* Slide-Over Job Drawer */}
			<JobDrawer
				isOpen={isCreatingJob || Boolean(activeEditingJob)}
				title={activeEditingJob ? 'Edit Job' : 'Add New Job'}
				subtitle={
					activeEditingJob 
						? `${activeEditingJob.company} — ${activeEditingJob.title}`
						: 'Capture discovery details; stage and status default to Search and Active.'
				}
				notesCount={activeEditingJob?.notes_count ?? 0}
				onOpenNotes={activeEditingJob ? () => setNotesJob(activeEditingJob) : undefined}
				onClose={handleCloseDrawer}>
					{activeEditingJob ? (
						<UpdateJobForm 
							job={activeEditingJob}
							onSubmit={handleUpdateJob}
							onCancel={handleCloseDrawer} />
					) : (
						<CreateJobForm 
							onSubmit={handleCreateJob}
							onCancel={handleCloseDrawer} />
					)}
			</JobDrawer>

			{/* Modals */}
			{deletingJob && (
				<DeleteJobModal
					job={deletingJob}
					onConfirm={handleDeleteJob}
					onCancel={() => setDeletingJob(null)} />
			)}

			{assessingJob && (
				<AssessmentModal
					company={assessingJob.company}
					jobTitle={assessingJob.title}
					initialScores={initialScores}
					loading={loadingAssessment}
					onSubmit={handleSaveAssessment}
					onCancel={() => {
						setAssessingJob(null)
						setInitialScores(null)
						setLoadingAssessment(false)
					}} />
			)}

			{notesJob && (
				<JobNotesModal 
					job={notesJob}
					onNotesCountChange={handleNotesCountChange}
					onClose={() => setNotesJob(null)} />
			)}
		</main>
	)
}

export default App