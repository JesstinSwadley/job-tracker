import React, { useEffect } from 'react'

interface JobDrawerProps {
  isOpen: boolean
  title: string
  subtitle?: string
  notesCount?: number
  onOpenNotes?: () => void
  onClose: () => void
  children: React.ReactNode
}

const JobDrawer = ({
	isOpen,
	title,
	subtitle,
	notesCount = 0,
	onOpenNotes,
	onClose,
	children,
}: JobDrawerProps) => {
	useEffect(() => {
		if (!isOpen) return

		const handleKeyDown = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose()
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [isOpen, onClose])

	if (!isOpen) return null

	return (
		<div 
			className="fixed inset-0 z-50 flex justify-end">
				{/* Backdrop */}
				<div
					data-testid="job-drawer-backdrop"
					onClick={onClose}
					className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity" />

				{/* Slide-over Panel */}
				<div
					role="dialog"
					aria-modal="true"
					aria-labelledby="job-drawer-title"
					className="relative z-10 w-full max-w-2xl bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col overflow-hidden">
						{/* Sticky Header */}
						<div 
							className="px-6 py-4 bg-slate-50/70 border-b border-slate-200/80 flex items-start justify-between gap-4 shrink-0">
								<div className="min-w-0">
									<h2 id="job-drawer-title" className="text-base font-semibold text-slate-900">
										{title}
									</h2>

									{subtitle && (
										<p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>
									)}
								</div>

								<div 
									className="flex items-center gap-2 shrink-0">
										{onOpenNotes && (
											<button
												type="button"
												onClick={onOpenNotes}
												className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors cursor-pointer">
													{notesCount > 0 ? `Notes (${notesCount})` : 'Notes'}
											</button>
										)}

										<button
											type="button"
											aria-label="Close drawer"
											onClick={onClose}
											className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer">
												<span 
													aria-hidden="true" 
													className="block text-sm font-bold leading-none">
														✕
												</span>
										</button>
								</div>
						</div>

						{/* Scrollable Form Body */}
						<div className="flex-1 overflow-y-auto p-6">
							{children}
						</div>
				</div>
		</div>
	)
}

export default JobDrawer