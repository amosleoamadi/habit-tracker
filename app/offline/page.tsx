"use client";

export default function OfflinePage() {
  return (
    <div className="flex items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 p-4">
      <div className="text-center">
        {/* Icon */}
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-yellow-100">
          <svg
            className="h-7 w-7 text-yellow-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8.111 16H5a2 2 0 01-2-2V6a2 2 0 012-2h11a2 2 0 012 2v8m-5-6h5M6 20h12a2 2 0 002-2v-2a2 2 0 00-2-2H6a2 2 0 00-2 2v2a2 2 0 002 2z"
            />
          </svg>
        </div>

        {/* Title */}
        <h1 className="text-lg font-semibold text-slate-900">
          You are offline
        </h1>

        {/* Message */}
        <p className="mt-1 text-sm text-slate-500">Check your connection</p>

        {/* Button */}
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    </div>
  );
}
