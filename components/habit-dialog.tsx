/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useState, useEffect } from "react";
import { Habit } from "@/lib/habits";

interface HabitDialogProps {
  isOpen: boolean;
  habit?: Habit;
  onClose: () => void;
  onSubmit: (
    name: string,
    description: string,
    color: string,
    frequency: "daily" | "weekly" | "monthly",
  ) => void;
  isLoading?: boolean;
}

const COLOR_OPTIONS = [
  "#3b82f6", // blue
  "#ef4444", // red
  "#10b981", // green
  "#f59e0b", // amber
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#06b6d4", // cyan
  "#f97316", // orange
];

const FREQUENCY_OPTIONS = [
  { value: "daily" as const, label: "Daily" },
  { value: "weekly" as const, label: "Weekly" },
  { value: "monthly" as const, label: "Monthly" },
];

type Frequency = "daily" | "weekly" | "monthly";

export function HabitDialog({
  isOpen,
  habit,
  onClose,
  onSubmit,
  isLoading = false,
}: HabitDialogProps) {
  // Initialize state
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#3b82f6");
  const [frequency, setFrequency] = useState<Frequency>("daily");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset form when habit changes or dialog opens
  useEffect(() => {
    if (isOpen) {
      setName(habit?.name || "");
      setDescription(habit?.description || "");
      setColor(habit?.color || "#3b82f6");
      setFrequency(habit?.frequency || "daily");
      setErrors({});
    }
  }, [habit, isOpen]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setColor("#3b82f6");
    setFrequency("daily");
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!name.trim()) {
      newErrors.name = "Habit name is required";
    } else if (name.length < 2) {
      newErrors.name = "Habit name must be at least 2 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onSubmit(name, description, color, frequency);
    resetForm();
    onClose();
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleFrequencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFrequency(e.target.value as Frequency);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 bg-opacity-50 p-4"
      onClick={handleClose}
      role="presentation"
      data-testid="habit-dialog-overlay"
    >
      <div
        className="w-full max-w-md rounded-lg bg-white shadow-lg"
        onClick={(e) => e.stopPropagation()}
        data-testid="habit-dialog-container"
      >
        {/* Header */}
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-xl font-bold text-slate-900">
            {habit ? "Edit Habit" : "Create New Habit"}
          </h2>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-4 p-6"
          data-testid="habit-form"
        >
          {/* Habit Name */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-slate-900 mb-1"
            >
              Habit Name
            </label>
            <input
              id="name"
              type="text"
              placeholder="e.g., Morning Run, Meditation"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors({ ...errors, name: "" });
              }}
              disabled={isLoading}
              data-testid="habit-name-input"
              className={`w-full rounded-md border px-3 py-2 text-sm placeholder-slate-400 focus:outline-none focus:ring-1 disabled:opacity-50 ${
                errors.name
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500"
                  : "border-slate-300 focus:border-blue-500 focus:ring-blue-500"
              }`}
            />
            {errors.name && (
              <p
                className="mt-1 text-xs text-red-600"
                data-testid="habit-name-error"
              >
                {errors.name}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-slate-900 mb-1"
            >
              Description (Optional)
            </label>
            <textarea
              id="description"
              placeholder="Add notes about this habit..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading}
              data-testid="habit-description-input"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              rows={3}
            />
          </div>

          {/* Frequency Select */}
          <div>
            <label
              htmlFor="frequency"
              className="block text-sm font-medium text-slate-900 mb-1"
            >
              Frequency
            </label>
            <select
              id="frequency"
              value={frequency}
              onChange={handleFrequencyChange}
              disabled={isLoading}
              data-testid="habit-frequency-select"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
            >
              {FREQUENCY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Color
            </label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  disabled={isLoading}
                  className={`h-8 w-8 rounded-full border-2 transition-all ${
                    color === c
                      ? "border-slate-900 ring-2 ring-offset-2 ring-slate-900"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Color: ${c}`}
                  data-testid={`color-option-${c.replace("#", "")}`}
                />
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={isLoading}
              data-testid="habit-cancel-button"
              className="flex-1 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 hover:border-slate-400 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              data-testid="habit-save-button"
              className="flex-1 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-blue-700 disabled:opacity-50"
            >
              {isLoading ? "Saving..." : habit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
