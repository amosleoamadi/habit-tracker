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
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mb-4 inline-block">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
          </div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <>
      <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="border-b border-slate-200 bg-white shadow-sm">
          <div className="mx-auto max-w-4xl px-4 py-4 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">My Habits</h1>
                <p className="text-sm text-slate-600">{session.email}</p>
              </div>
              <button
                onClick={handleLogoutClick}
                className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400"
              >
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          {habits.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 py-12 text-center">
              <svg
                className="mx-auto h-12 w-12 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <h3 className="mt-4 text-lg font-semibold text-slate-900">
                No habits yet
              </h3>
              <p className="mt-2 text-slate-600">
                Create your first habit to get started on your journey to
                success!
              </p>
              <button
                onClick={() => setShowDialog(true)}
                className="mt-6 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700"
              >
                Create Your First Habit
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setEditingHabit(null);
                    setShowDialog(true);
                  }}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700"
                >
                  + Add New Habit
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={handleCancelLogout}
          role="presentation"
          data-testid="logout-modal-overlay"
        >
          <div
            className="w-full max-w-md rounded-lg bg-white shadow-lg"
            onClick={(e) => e.stopPropagation()}
            data-testid="logout-modal-container"
          >
            {/* Modal Header */}
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-900">
                Confirm Logout
              </h2>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4">
              <p className="text-slate-700">Are you sure you want to logout?</p>
              <p className="mt-2 text-sm text-slate-500">
                You will need to login again to access your habits.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-2 border-t border-slate-200 px-6 py-4">
              <button
                onClick={handleCancelLogout}
                className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400"
                data-testid="logout-modal-cancel"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmLogout}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-700"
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
