"use client";

import { useState } from "react";
import { Habit } from "@/lib/habits";
import { useStreak } from "@/hooks/use-streak";
import { getSlug } from "@/lib/slug";

interface HabitCardProps {
  habit: Habit;
  onToggle: (habitId: string) => void;
  onEdit: (habitId: string) => void;
  onDelete: (habitId: string) => void;
  isLoading?: boolean;
}

export function HabitCard({
  habit,
  onToggle,
  onEdit,
  onDelete,
  isLoading = false,
}: HabitCardProps) {
  const { streak, isCompletedToday } = useStreak(habit);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const slug = getSlug(habit.name);

  const handleDeleteClick = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    onDelete(habit.id);
    setShowDeleteModal(false);
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
  };

  return (
    <>
      <div
        className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md"
        data-testid={`habit-card-${slug}`}
      >
        {/* Header with color indicator and title */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1">
            <div
              className="mt-1 h-3 w-3 rounded-full shrink-0"
              style={{ backgroundColor: habit.color }}
              aria-hidden="true"
            />
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-semibold text-slate-900 wrap-break-word">
                {habit.name}
              </h3>
              {habit.description && (
                <p className="mt-1 text-sm text-slate-600 wrap-break-word">
                  {habit.description}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Streak Display */}
        <div
          className="mb-4 flex items-center gap-2 rounded-md bg-slate-50 p-3"
          data-testid={`habit-streak-${slug}`}
        >
          <svg
            className="h-5 w-5 text-amber-500 shrink-0"
            fill="currentColor"
            viewBox="0 0 20 20"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-sm font-semibold text-slate-900">
            {streak} day streak
          </span>
        </div>

        {/* Completion Button */}
        <div className="mb-4">
          <button
            onClick={() => onToggle(habit.id)}
            disabled={isLoading}
            data-testid={`habit-complete-${slug}`}
            className={`w-full rounded-lg px-4 py-3 font-medium transition-all ${
              isCompletedToday
                ? "bg-green-100 text-green-700 hover:bg-green-200 disabled:opacity-50"
                : "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50"
            }`}
            aria-pressed={isCompletedToday}
          >
            {isCompletedToday ? "✓ Completed Today" : "Mark as Complete"}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(habit.id)}
            disabled={isLoading}
            data-testid={`habit-edit-${slug}`}
            className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400 disabled:opacity-50 sm:text-sm"
          >
            Edit
          </button>
          <button
            onClick={handleDeleteClick}
            disabled={isLoading}
            data-testid={`habit-delete-${slug}`}
            className="flex-1 rounded-md border border-red-300 bg-white px-4 py-2 text-xs font-medium text-red-600 transition-all hover:bg-red-50 hover:border-red-400 disabled:opacity-50 sm:text-sm"
          >
            Delete
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={handleCancelDelete}
          role="presentation"
          data-testid={`delete-modal-overlay-${slug}`}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white shadow-lg"
            onClick={(e) => e.stopPropagation()}
            data-testid={`delete-modal-container-${slug}`}
          >
            {/* Modal Header */}
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="text-xl font-bold text-slate-900">Delete Habit</h2>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-4">
              <p className="text-slate-700">
                Are you sure you want to delete{" "}
                <span className="font-semibold text-slate-900">
                  {habit.name}
                </span>
                ?
              </p>
              <p className="mt-2 text-sm text-slate-500">
                This action cannot be undone. All your progress for this habit
                will be lost.
              </p>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-2 border-t border-slate-200 px-6 py-4">
              <button
                onClick={handleCancelDelete}
                className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400"
                data-testid={`delete-modal-cancel-${slug}`}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="flex-1 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-red-700"
                data-testid={`delete-modal-confirm-${slug}`}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
