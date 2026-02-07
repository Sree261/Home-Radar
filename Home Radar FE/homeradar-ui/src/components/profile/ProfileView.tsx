import type { UserProfileResponse } from "@/types";

interface ProfileViewProps {
  user: UserProfileResponse | null;
}

export function ProfileView({ user }: ProfileViewProps) {
  if (!user) {
    // Loading skeleton
    return (
      <div className="bg-[#1a2332] rounded-lg p-4 sm:p-6 md:p-8">
        <h2 className="text-lg font-semibold text-white mb-6">Account Information</h2>
        <dl className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i}>
              <dt className="h-4 bg-[#233648] rounded w-24 mb-2 animate-pulse"></dt>
              <dd className="h-6 bg-[#233648] rounded w-full animate-pulse"></dd>
            </div>
          ))}
        </dl>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getAuthProviderLabel = (provider: string) => {
    if (provider === "LOCAL") return "Email/Password";
    if (provider === "GOOGLE") return "Google";
    if (provider === "GITHUB") return "GitHub";
    return provider;
  };

  return (
    <div className="bg-[#1a2332] rounded-lg p-4 sm:p-6 md:p-8">
      <h2 className="text-lg font-semibold text-white mb-6">Account Information</h2>

      <dl className="space-y-5">
        {/* Full Name */}
        <div>
          <dt className="text-sm text-[#92adc9] mb-1.5">Full Name</dt>
          <dd className="text-base text-white font-medium">{user.name}</dd>
        </div>

        {/* Email Address */}
        <div>
          <dt className="text-sm text-[#92adc9] mb-1.5">Email Address</dt>
          <dd className="text-base text-white font-medium">{user.email}</dd>
        </div>

        {/* Account Type */}
        <div>
          <dt className="text-sm text-[#92adc9] mb-1.5">Account Type</dt>
          <dd className="text-base text-white font-medium">
            {getAuthProviderLabel(user.authProvider)}
          </dd>
        </div>

        {/* Email Verification Status */}
        <div>
          <dt className="text-sm text-[#92adc9] mb-1.5">Email Verification</dt>
          <dd>
            {user.emailVerified ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-medium">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-sm font-medium">
                <span className="material-symbols-outlined text-sm">pending</span>
                Not Verified
              </span>
            )}
          </dd>
        </div>

        {/* Member Since */}
        <div>
          <dt className="text-sm text-[#92adc9] mb-1.5">Member Since</dt>
          <dd className="text-base text-white font-medium">
            {formatDate(user.createdAt)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
