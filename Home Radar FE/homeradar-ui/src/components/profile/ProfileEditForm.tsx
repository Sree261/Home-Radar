"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileFormData } from "@/lib/validation/profile";
import { userApi } from "@/lib/api";
import type { UserProfileResponse } from "@/types";

interface ProfileEditFormProps {
  user: UserProfileResponse;
  onCancel: () => void;
  onSaved: (updated: UserProfileResponse) => void;
}

export function ProfileEditForm({ user, onCancel, onSaved }: ProfileEditFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    try {
      setSubmitError(null);
      const updatedUser = await userApi.updateMe({ name: data.name });
      onSaved(updatedUser);
    } catch (error) {
      setSubmitError(
        error instanceof Error ? error.message : "Failed to update profile"
      );
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="bg-[#1a2332] rounded-lg p-4 sm:p-6 md:p-8">
      <h2 className="text-lg font-semibold text-white mb-6">Edit Profile</h2>

      <div className="space-y-5">
        {/* Name Input */}
        <div>
          <label htmlFor="name" className="block text-sm text-[#92adc9] mb-2">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            {...register("name")}
            className="w-full text-base min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1a2332] border border-[#233648] text-white placeholder:text-[#5f748a] focus:border-[#137fec] focus:ring-2 focus:ring-[#137fec] transition-colors"
            aria-invalid={errors.name ? "true" : "false"}
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {errors.name && (
            <p id="name-error" className="mt-1.5 text-sm text-red-400">
              {errors.name.message}
            </p>
          )}
        </div>

        {/* Email Input (Read-only) */}
        <div>
          <label htmlFor="email" className="block text-sm text-[#92adc9] mb-2">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            value={user.email}
            disabled
            className="w-full text-base min-h-[44px] px-4 py-2.5 rounded-lg bg-[#1a2332] border border-[#233648] text-white opacity-60 cursor-not-allowed"
          />
          <p className="mt-1.5 text-xs text-[#92adc9]">Email cannot be changed</p>
        </div>
      </div>

      {/* Error Alert */}
      {submitError && (
        <div className="mt-5 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-2">
          <span className="material-symbols-outlined text-red-400 text-lg mt-0.5">error</span>
          <p className="text-sm text-red-400">{submitError}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#1a2332] border border-[#233648] text-white hover:bg-[#233648] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="min-h-[44px] px-6 py-2.5 rounded-lg bg-[#137fec] text-white hover:bg-[#1068c9] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {isSubmitting ? (
            <>
              <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
              Saving...
            </>
          ) : (
            "Save Changes"
          )}
        </button>
      </div>
    </form>
  );
}
