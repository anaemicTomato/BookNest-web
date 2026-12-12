
import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  BookOpen,
  UserRound,
  LockKeyhole,
  ArrowRight,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

import { useAuth, HOME } from "../auth/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import bookIllustration from "../assets/booknest-illustration.png";
import bookNestLogo from "../assets/BookNest-logo.png";

const INSTITUTION =
  "Dipolog Medical Center College Foundation, Inc.";

export default function Login() {
  const { user, login } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={HOME[user.role]} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen h-screen items-center justify-center overflow-hidden bg-[#F3FAF7] p-2 sm:p-3 lg:p-4">

      {/* Background Decorations */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#4BC3A8]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[500px] w-[500px] rounded-full bg-[#A8E8D6]/30 blur-3xl" />

      {/* Main Container */}
      <div className="relative isolate grid h-full min-h-0 w-full max-w-[1180px] transform-gpu overflow-hidden rounded-[24px] border border-[#E4F0EB] shadow-[0_25px_80px_-25px_rgba(23,43,50,0.15)] lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT PANEL */}
        <section className="relative flex flex-col justify-center bg-white px-7 py-5 sm:px-10 lg:px-12 xl:px-16">
          
        {/* Institutional Branding */}
        <div className="mb-7 flex items-center gap-3">
          <img
            src={bookNestLogo}
            alt="BookNest Logo"
            className="h-12 w-12 shrink-0 object-contain"
          />

          <div className="flex flex-col justify-center gap-1">
            <span className="text-sm font-semibold tracking-[0.12em] text-[#172B32]">
              BOOKNEST
            </span>

            <span className="text-[10px] font-semibold tracking-[0.18em] text-[#32A88D]">
              DMCCFI COLLEGE LIBRARY
            </span>
          </div>
        </div>


          {/* Heading */}
          <div className="mb-6">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#DDF2EA] bg-[#F0FAF6] px-3 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#36AA91]" />
              <span className="text-xs font-semibold tracking-wide text-[#36AA91]">
                LIBRARY PORTAL
              </span>
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#172B32] sm:text-[34px]">
              Welcome back!
            </h1>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#718096]">
              Sign in to manage your account
              <br></br>
              and stay connected with the library.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <span className="font-bold">!</span>
                <span>{error}</span>
              </div>
            )}

            {/* Username */}
            <div className="space-y-2">
              <Label
                htmlFor="username"
                className="text-sm font-semibold text-[#2e5e82]"
              >
                Username
              </Label>

              <div className="group relative">
                <UserRound className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9AADA6] transition-colors group-focus-within:text-[#36AA91]" />

                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  autoComplete="username"
                  disabled={loading}
                  className="h-[46px] rounded-xl border-[#E1ECE7] bg-[#FAFCFB] pl-11 text-sm text-[#172B32] shadow-none transition-all placeholder:text-[#A5B3AE] hover:border-[#B7DCD0] focus-visible:border-[#4BC3A8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#4BC3A8]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label
                htmlFor="password"
                className="text-sm font-semibold text-[#2e5e82]"
              >
                Password
              </Label>

              <div className="group relative">
                <LockKeyhole className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#9AADA6] transition-colors group-focus-within:text-[#36AA91]" />

                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  disabled={loading}
                  className="h-[46px] rounded-xl border-[#E1ECE7] bg-[#FAFCFB] pl-11 pr-12 text-sm text-[#172B32] shadow-none transition-all placeholder:text-[#A5B3AE] hover:border-[#B7DCD0] focus-visible:border-[#4BC3A8] focus-visible:bg-white focus-visible:ring-4 focus-visible:ring-[#4BC3A8]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md text-[#9AADA6] transition-colors hover:text-[#36AA91] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4BC3A8] focus-visible:ring-offset-2"
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                >
                  {showPassword ? (
                    <EyeOff className="h-[18px] w-[18px]" />
                  ) : (
                    <Eye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <Button
              type="submit"
              disabled={loading}
              className="group mt-2 h-[48px] w-full rounded-xl bg-gradient-to-r from-[#4BC3A8] to-[#36AA91] text-[15px] font-bold text-white shadow-lg shadow-[#4BC3A8]/20 transition-all duration-300 hover:-translate-y-0.5 hover:from-[#42B99F] hover:to-[#299A80] hover:shadow-xl hover:shadow-[#4BC3A8]/30 disabled:translate-y-0 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign in to your account
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </Button>
          </form>

          {/* Registration */}
          <div className="mt-6 border-t border-[#EDF2EF] pt-5 text-center">
            <p className="text-sm text-[#84938D]">
              Don't have an account yet?{" "}
              <Link
                to="/register"
                className="font-bold text-[#36AA91] transition-colors hover:text-[#25866F] hover:underline"
              >
                Register here
              </Link>
            </p>
          </div>

          {/* Footer */}
          <p className="mt-5 text-center text-[10px] leading-4 tracking-wide text-[#A2B0AA]">
            © {new Date().getFullYear()} BookNest
            <br />
            {INSTITUTION}
          </p>
        </section>

        {/* RIGHT PANEL */}
        <section className="relative -mr-px hidden min-w-0 flex-col items-center justify-center overflow-hidden rounded-r-[23px] bg-gradient-to-br from-[#E9FAF4] via-[#DDF7EF] to-[#CFF1E6] px-10 py-12 lg:flex">

          {/* Decorative Circles */}
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-[#8BDCC5]/30" />
          <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-[#8BDCC5]/30" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-white/30 blur-3xl" />

          {/* Top Badge */}
          <div className="absolute right-10 top-10 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/50 px-4 py-2 shadow-sm backdrop-blur-sm">
            <BookOpen className="h-4 w-4 text-[#36AA91]" />
            <span className="text-xs font-semibold tracking-wide text-[#398C79]">
              BROWSE OUR CATALOGS!
            </span>
          </div>

          {/* Illustration and Message */}
          <div className="relative z-10 flex w-full max-w-[560px] flex-col items-center">

            <div className="relative flex w-full items-center justify-center">
              <div className="absolute h-[300px] w-[300px] rounded-full bg-white/50 blur-3xl" />

              <img
                src={bookIllustration}
                alt="BookNest illustration of birds and books"
                className="relative z-10 w-[min(100%,440px)] object-contain drop-shadow-[0_20px_30px_rgba(48,120,99,0.12)] transition-transform duration-700 hover:scale-[1.025]"
              />
            </div>

            {/* Brand Message */}
            <div className="mt-2 max-w-md text-center">
              <h2 className="text-[27px] font-extrabold leading-tight tracking-tight text-[#244D43]">
                Your library.
                <br />
                <span className="text-[#36AA91]">
                  Your academic resource.
                </span>
              </h2>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#648A7E]">
                Explore the library catalog, access available
                resources, and manage your borrowing activities
                through BookNest.
              </p>
            </div>

            {/* Decorative Indicators */}
            <div className="mt-9 flex items-center gap-2"></div>
          </div>

          {/* Bottom Caption */}
          <div className="absolute bottom-8 left-0 right-0 px-6 text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#83AA9E]">
              {INSTITUTION}
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
