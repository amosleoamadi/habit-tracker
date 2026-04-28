export function SplashScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="flex flex-col items-center gap-6">
        {/* Logo/Icon */}
        <div className="relative">
          <div className="h-20 w-20 rounded-full bg-linear-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <svg
              className="h-12 w-12 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>

        {/* App Name */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">Habit Tracker</h1>
          <p className="mt-2 text-sm text-slate-400">
            Build better habits, one day at a time
          </p>
        </div>

        {/* Loading Animation */}
        <div className="mt-8 flex gap-2">
          <div
            className="h-2 w-2 rounded-full bg-blue-400 animate-bounce"
            style={{ animationDelay: "0s" }}
          />
          <div
            className="h-2 w-2 rounded-full bg-blue-400 animate-bounce"
            style={{ animationDelay: "0.2s" }}
          />
          <div
            className="h-2 w-2 rounded-full bg-blue-400 animate-bounce"
            style={{ animationDelay: "0.4s" }}
          />
        </div>
      </div>
    </div>
  );
}
