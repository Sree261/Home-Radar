import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/layout/Navbar";

export default function LandingPage() {
  return (
    <div className="relative flex min-h-dvh w-full flex-col bg-[#101922]">
      {/* Navigation */}
      <Navbar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col items-center w-full">
        {/* Hero Section */}
        <div className="w-full px-4 md:px-10 lg:px-20 py-10 flex justify-center">
          <div className="max-w-[1200px] w-full rounded-2xl overflow-hidden border border-[#233648] relative min-h-[420px] md:min-h-[480px]">
            {/* Hero Background Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src="/images/building.png"
                alt="Modern cityscape"
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 90vw, 1200px"
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#101922]/80 via-[#101922]/70 to-[#101922]/95"></div>
            </div>

            <div className="relative z-10 flex flex-col gap-6 items-center justify-center min-h-[420px] md:min-h-[480px] p-6 md:p-8 text-center">
              <div className="flex flex-col gap-4 max-w-3xl">
                <div className="flex justify-center mb-2">
                  <span className="px-4 py-1.5 rounded-full bg-[#137fec]/20 text-[#137fec] text-xs font-bold uppercase tracking-wider border border-[#137fec]/30">
                    ✦ AI-Powered Search
                  </span>
                </div>
                <h1 className="text-white text-3xl md:text-5xl lg:text-6xl font-bold leading-tight tracking-tight drop-shadow-xl">
                  Find your perfect home based on what matters most
                </h1>
                <p className="text-slate-300 text-base md:text-xl font-light leading-relaxed max-w-2xl mx-auto drop-shadow-md">
                  Stop compromising. Our amenity-weighting engine helps you
                  locate neighborhoods that align with your specific lifestyle
                  needs.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center mt-4">
                <Link
                  href="/register"
                  className="flex min-w-[160px] min-h-[44px] cursor-pointer items-center justify-center rounded-lg h-12 px-8 bg-[#137fec] hover:bg-[#1171d4] text-white text-base font-bold transition-all transform hover:scale-105 shadow-xl shadow-[#137fec]/30"
                >
                  <span className="mr-2">Get Started</span>
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </Link>
                <Link
                  href="#features"
                  className="flex min-w-[160px] min-h-[44px] cursor-pointer items-center justify-center rounded-lg h-12 px-8 bg-white/10 border border-white/20 hover:bg-white/20 text-white text-base font-medium transition-all backdrop-blur-sm"
                >
                  <span className="material-symbols-outlined text-sm mr-2">
                    play_circle
                  </span>
                  Watch Demo
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div id="features" className="w-full px-4 md:px-20 py-16 max-w-[1200px]">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 md:p-8 rounded-2xl bg-[#1c2a36] border border-[#233648] hover:border-[#137fec]/30 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-[#137fec]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[#137fec] text-3xl">
                  home
                </span>
              </div>
              <h3 className="text-white text-xl font-bold mb-3">
                Weighted Amenities
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Prioritize what matters. Give parks a 10 and nightlife a 2, or
                vice versa — our algorithm adjusts.
              </p>
            </div>

            <div className="p-6 md:p-8 rounded-2xl bg-[#1c2a36] border border-[#233648] hover:border-[#137fec]/30 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-[#137fec]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[#137fec] text-3xl">
                  layers
                </span>
              </div>
              <h3 className="text-white text-xl font-bold mb-3">
                Data Layers
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Visualize noise levels, commute times, and school ratings
                directly on the map.
              </p>
            </div>

            <div className="p-6 md:p-8 rounded-2xl bg-[#1c2a36] border border-[#233648] hover:border-[#137fec]/30 transition-all group">
              <div className="w-14 h-14 rounded-xl bg-[#137fec]/10 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-[#137fec] text-3xl">
                  notifications
                </span>
              </div>
              <h3 className="text-white text-xl font-bold mb-3">
                Smart Alerts
              </h3>
              <p className="text-slate-400 leading-relaxed">
                Get notified instantly when a home matching your weighted score
                hits the market.
              </p>
            </div>
          </div>
        </div>

        {/* Pricing Section */}
        <div className="w-full px-4 md:px-20 py-16 max-w-[1200px]">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Choose your plan
            </h2>
            <p className="text-slate-400 text-lg">
              Start for free, upgrade when you need more power.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Free Tier */}
            <div className="p-6 md:p-8 rounded-2xl bg-[#1c2a36] border border-[#233648] flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-700 text-slate-300 uppercase">
                  Popular
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">The Scout</h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-bold text-white">$0</span>
                <span className="text-slate-400">/mo</span>
              </div>
              <p className="text-slate-400 mb-6 flex-grow">
                Perfect for casual browsing and getting a feel for the market.
              </p>
              <Link
                href="/register"
                className="w-full h-12 min-h-[44px] rounded-lg bg-white/10 border border-white/20 hover:bg-white/20 text-white font-bold flex items-center justify-center transition-colors mb-6"
              >
                Sign Up Free
              </Link>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Basic search capabilities
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Max 3 defined amenities
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Standard map view
                </li>
              </ul>
            </div>

            {/* Pro Tier */}
            <div className="p-6 md:p-8 rounded-2xl bg-gradient-to-b from-[#137fec]/10 to-[#1c2a36] border-2 border-[#137fec]/50 flex flex-col relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#137fec] text-white uppercase">
                  Recommended
                </span>
              </div>
              <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-[#137fec]/20 text-[#137fec] uppercase">
                  Pro
                </span>
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">
                The Architect
              </h3>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-4xl font-bold text-white">$19.99</span>
                <span className="text-slate-400">/mo</span>
              </div>
              <p className="text-slate-400 mb-6 flex-grow">
                For serious house hunters who need deep data insights.
              </p>
              <Link
                href="/register"
                className="w-full h-12 min-h-[44px] rounded-lg bg-[#137fec] hover:bg-[#1171d4] text-white font-bold flex items-center justify-center transition-colors shadow-lg shadow-[#137fec]/20 mb-6"
              >
                Get Pro
              </Link>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Unlimited weighted amenities
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Advanced data layers (Noise, Crime)
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Commute time analysis
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="material-symbols-outlined text-[#137fec] text-lg">
                    check_circle
                  </span>
                  Priority support
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="w-full border-t border-[#233648] bg-[#0d141c] py-12 mt-auto">
          <div className="max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex flex-col items-center md:items-start gap-2">
              <div className="flex items-center gap-2 text-white mb-2">
                <span className="material-symbols-outlined text-[#137fec] text-2xl">
                  radar
                </span>
                <span className="text-lg font-bold">Home Radar</span>
              </div>
              <p className="text-slate-500 text-sm text-center md:text-left max-w-[300px]">
                Data-driven home finding for the modern age.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-8">
              <a
                className="inline-flex items-center min-h-[44px] py-2 px-2 text-slate-400 hover:text-[#137fec] transition-colors text-sm font-medium"
                href="#"
              >
                Privacy Policy
              </a>
              <a
                className="inline-flex items-center min-h-[44px] py-2 px-2 text-slate-400 hover:text-[#137fec] transition-colors text-sm font-medium"
                href="#"
              >
                Terms of Service
              </a>
              <a
                className="inline-flex items-center min-h-[44px] py-2 px-2 text-slate-400 hover:text-[#137fec] transition-colors text-sm font-medium"
                href="#"
              >
                Contact
              </a>
            </div>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-11 h-11 rounded-full bg-[#1c2a36] border border-[#233648] flex items-center justify-center text-slate-400 hover:text-[#137fec] hover:border-[#137fec]/50 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z" />
                </svg>
              </a>
              <a
                href="#"
                className="w-11 h-11 rounded-full bg-[#1c2a36] border border-[#233648] flex items-center justify-center text-slate-400 hover:text-[#137fec] hover:border-[#137fec]/50 transition-colors"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
              </a>
            </div>
          </div>
          <div className="max-w-[1200px] mx-auto px-6 mt-8 pt-8 border-t border-[#233648] text-center">
            <p className="text-slate-600 text-sm">
              © 2026 Home Radar. All rights reserved.
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
