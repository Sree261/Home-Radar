"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/stores/authStore";
import { userApi } from "@/lib/api";
import type { UserProfileResponse } from "@/types";
import { ProfileView, ProfileEditForm } from "@/components/profile";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await userApi.getMe();
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaved = (updated: UserProfileResponse) => {
    // Update local profile state with full UserProfileResponse
    setProfile(updated);
    setIsEditing(false);

    // Update Zustand authStore with User type (no createdAt field)
    const { setUser } = useAuthStore.getState();
    setUser({
      id: updated.id,
      email: updated.email,
      name: updated.name,
      emailVerified: updated.emailVerified,
      authProvider: updated.authProvider,
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-full bg-[#0a0f16]">
        <div className="flex flex-col items-center gap-3">
          <span className="material-symbols-outlined text-4xl text-[#137fec] animate-spin">
            progress_activity
          </span>
          <p className="text-[#92adc9]">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-full bg-[#0a0f16] p-4">
        <div className="max-w-md w-full bg-[#1a2332] rounded-lg p-6 border border-red-500/30">
          <div className="flex items-start gap-3 mb-4">
            <span className="material-symbols-outlined text-red-400 text-2xl">error</span>
            <div>
              <h3 className="text-lg font-semibold text-white mb-1">Failed to Load Profile</h3>
              <p className="text-sm text-[#92adc9]">{error}</p>
            </div>
          </div>
          <button
            onClick={loadProfile}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#137fec] hover:bg-[#1068c9] text-white transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto min-h-full bg-[#0a0f16]">
      <div className="p-4 md:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-white">Profile</h1>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center gap-2 min-h-[44px] min-w-[44px] sm:px-4 px-2 py-2 rounded-lg bg-[#1a2332] border border-[#233648] text-white hover:bg-[#233648] transition-colors"
              >
                <span className="material-symbols-outlined">edit</span>
                <span className="hidden sm:inline">Edit</span>
              </button>
            )}
          </div>

          {/* Content */}
          {isEditing ? (
            <ProfileEditForm
              user={profile!}
              onCancel={() => setIsEditing(false)}
              onSaved={handleSaved}
            />
          ) : (
            <ProfileView user={profile} />
          )}
        </div>
      </div>
    </div>
  );
}
