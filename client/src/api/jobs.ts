import type { CreateJobInput, Job, UpdateJobInput } from '../types'
import { request } from './http'

export function fetchJobs(): Promise<Job[]> {
	return request<Job[]>('/jobs')
}

export function createJob(input: CreateJobInput): Promise<Job> {
	const today = new Date().toLocaleDateString('en-CA')

	const payload = {
		...input,
		stage: 'Search',
		interview_round: 0,
		status: 'Active',
		date_found: today,
		date_assessed: '',
		date_applied: '',
		resume_url: '',
		cover_letter_url: '',
		notes: '',
	}

	return request<Job>('/jobs', {
		method: 'POST',
		body: JSON.stringify(payload),
	})
}

export function updateJob(id: number, input: UpdateJobInput): Promise<Job> {
	return request<Job>(`/jobs/${id}`, {
		method: 'PUT',
		body: JSON.stringify(input),
	})
}

export function deleteJob(id: number): Promise<void> {
	return request<void>(`/jobs/${id}`, {
		method: 'DELETE',
	})
}