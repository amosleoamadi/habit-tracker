"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useHabits } from "@/hooks/use-habits";
import { HabitCard } from "@/components/habit-card";
import { HabitDialog } from "@/components/habit-dialog";

export default function DashboardPage() {
  const router = useRouter();
  const { session, isLoading: authLoading, logout } = useAuth();
  const {
    habits,
    createHabit,
    updateHabit,
    deleteHabit,
    markComplete,
    unmarkComplete,
    isLoading: habitsLoading,
  } = useHabits(session?.userId);

  const [showDialog, setShowDialog] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Redirect to login if not authenticated (after loading is done)
  if (!authLoading && !session) {
    router.replace("/login");
    return null;
  }

  const handleCreateHabit = async (
    name: string,
    description: string,
    color: string,
    frequency: "daily" | "weekly" | "monthly",
  ) => {
    setIsSubmitting(true);
    try {
      createHabit(name, description, color, frequency);
      setShowDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateHabit = async (
    name: string,
    description: string,
    color: string,
    frequency: "daily" | "weekly" | "monthly",
  ) => {
    if (!editingHabit) return;

    setIsSubmitting(true);
    try {
      updateHabit(editingHabit, {
        name,
        description,
        color,
        frequency,
      });
      setEditingHabit(null);
      setShowDialog(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleHabit = (habitId: string) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const today = new Date().toISOString().split("T")[0];
    const isCompletedToday = habit.completedDates.includes(today);

    if (isCompletedToday) {
      unmarkComplete(habitId);
    } else {
      markComplete(habitId);
    }
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = () => {
    logout();
    router.push("/login");
    setShowLogoutModal(false);
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  // Show loading spinner while auth or habits are loading
  if (authLoading || habitsLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="mb-4 inline-block">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          </div>
          <p className="text-slate-600 font-medium">Loading your habits...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  // Calculate stats
  const totalHabits = habits.length;
  const today = new Date().toISOString().split("T")[0];
  const completedToday = habits.filter((habit) =>
    habit.completedDates.includes(today),
  ).length;
  const completionRate =
    totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  return (
    <>
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur-sm shadow-sm">
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Habits</h1>
                <p className="text-sm text-slate-500">{session.email}</p>
              </div>
              <button
                onClick={handleLogoutClick}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
              >
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {/* Stats Section */}
          {habits.length > 0 && (
            <div className="mb-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total Habits
                    </p>
                    <p className="text-3xl font-bold text-slate-900">
                      {totalHabits}
                    </p>
                  </div>
                  <div className="rounded-full bg-blue-100 p-3">
                    <svg
                      className="h-6 w-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                      />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="rounded-lg bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Completed Today
                    </p>
                    <p className="text-3xl font-bold text-slate-900">
                      {completedToday}
                      <span className="text-lg text-slate-500">
                        /{totalHabits}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-full bg-green-100 p-3">
                    <svg
                      className="h-6 w-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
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
              </div>

              <div className="rounded-lg bg-white p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Completion Rate
                    </p>
                    <p className="text-3xl font-bold text-slate-900">
                      {completionRate}%
                    </p>
                  </div>
                  <div className="rounded-full bg-purple-100 p-3">
                    <svg
                      className="h-6 w-6 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                      />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {habits.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-white/50 py-16 text-center backdrop-blur-sm">
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100">
                <svg
                  className="h-10 w-10 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-slate-900">
                Welcome to Your Habit Journey! 🎯
              </h3>
              <p className="mx-auto mt-2 max-w-md text-slate-600">
                Create your first habit to get started on building better
                routines and tracking your progress.
              </p>
              <button
                onClick={() => setShowDialog(true)}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 4v16m8-8H4"
                  />
                </svg>
                Create Your First Habit
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Header with Add Button */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Your Habits
                  </h2>
                  <p className="text-sm text-slate-500">
                    Track your daily progress and stay consistent
                  </p>
                </div>
                <button
                  onClick={() => {
                    setEditingHabit(null);
                    setShowDialog(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  <svg
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  Add New Habit
                </button>
              </div>

              {/* Habit Grid */}
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {habits.map((habit) => (
                  <HabitCard
                    key={habit.id}
                    habit={habit}
                    onToggle={handleToggleHabit}
                    onEdit={(habitId) => {
                      setEditingHabit(habitId);
                      setShowDialog(true);
                    }}
                    onDelete={deleteHabit}
                    isLoading={isSubmitting}
                  />
                ))}
              </div>
            </div>
          )}
        </main>

        <HabitDialog
          key={editingHabit || "create"}
          isOpen={showDialog}
          habit={
            editingHabit ? habits.find((h) => h.id === editingHabit) : undefined
          }
          onClose={() => {
            setShowDialog(false);
            setEditingHabit(null);
          }}
          onSubmit={editingHabit ? handleUpdateHabit : handleCreateHabit}
          isLoading={isSubmitting}
        />
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-all"
          onClick={handleCancelLogout}
          role="presentation"
          data-testid="logout-modal-overlay"
        >
          <div
            className="w-full max-w-md transform animate-in fade-in zoom-in duration-200 rounded-xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
            data-testid="logout-modal-container"
          >
            {/* Modal Header */}
            <div className="border-b border-slate-200 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-red-100 p-2">
                  <svg
                    className="h-5 w-5 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Confirm Logout
                </h2>
              </div>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4">
              <p className="text-slate-700">Are you sure you want to logout?</p>
              <p className="mt-2 text-sm text-slate-500">
                You will need to login again to access your habits and track
                your progress.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 border-t border-slate-200 px-6 py-4">
              <button
                onClick={handleCancelLogout}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2"
                data-testid="logout-modal-cancel"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                data-testid="logout-modal-confirm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
