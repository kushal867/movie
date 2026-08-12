import { AlertTriangle } from 'lucide-react'

export default function ErrorState({
  message = 'Something went wrong.',
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center text-gray-300">
      <AlertTriangle className="text-kusu-red" size={32} />
      <p className="max-w-md text-sm">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="rounded bg-white/10 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-white/20"
        >
          Try again
        </button>
      )}
    </div>
  )
}
