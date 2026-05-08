import React, { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogIn, UserPlus, Dices } from "lucide-react";

type Mode = "login" | "signup";

interface AuthPageProps {
  onAuth: () => void;
}

export default function AuthPage({ onAuth }: AuthPageProps) {
  const { signUp, logIn } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(null);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [signupUsername, setSignupUsername] = useState("");
  const [signupEmail, setSignupEmail] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [signupConfirm, setSignupConfirm] = useState("");

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!loginEmail || !loginPassword) {
      setError("Please fill in all fields.");
      return;
    }
    const err = logIn(loginEmail, loginPassword);
    if (err) {
      setError(err);
    } else {
      onAuth();
    }
  }

  function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!signupUsername || !signupEmail || !signupPassword || !signupConfirm) {
      setError("Please fill in all fields.");
      return;
    }
    if (signupUsername.length < 3) {
      setError("Username must be at least 3 characters.");
      return;
    }
    if (signupPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (signupPassword !== signupConfirm) {
      setError("Passwords do not match.");
      return;
    }
    const err = signUp(signupUsername, signupEmail, signupPassword);
    if (err) {
      setError(err);
    } else {
      onAuth();
    }
  }

  function switchMode(m: Mode) {
    setMode(m);
    setError(null);
  }

  return (
    <div className="min-h-[100dvh] bg-black flex flex-col items-center justify-center px-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-[#00FF41]/5 blur-[120px]" />
      </div>

      {/* Logo */}
      <div className="flex items-center gap-3 mb-10 z-10">
        <Dices className="w-8 h-8 text-[#00FF41]" />
        <span className="text-3xl font-black tracking-tight text-[#00FF41]">
          FAKECASINO
        </span>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-[#0a0a0a] border border-[#00FF41]/20 rounded-2xl shadow-2xl shadow-[#00FF41]/5 z-10 overflow-hidden">
        {/* Tab switcher */}
        <div className="flex border-b border-[#00FF41]/20">
          <button
            data-testid="tab-login"
            onClick={() => switchMode("login")}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors ${
              mode === "login"
                ? "text-[#00FF41] border-b-2 border-[#00FF41] bg-[#00FF41]/5"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Log In
          </button>
          <button
            data-testid="tab-signup"
            onClick={() => switchMode("signup")}
            className={`flex-1 py-4 text-sm font-bold uppercase tracking-widest transition-colors ${
              mode === "signup"
                ? "text-[#00FF41] border-b-2 border-[#00FF41] bg-[#00FF41]/5"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="p-8">
          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-gray-300 text-xs uppercase tracking-widest">
                  Username or Email
                </Label>
                <Input
                  id="login-email"
                  data-testid="input-login-email"
                  type="text"
                  autoComplete="username"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="your@email.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-gray-300 text-xs uppercase tracking-widest">
                  Password
                </Label>
                <Input
                  id="login-password"
                  data-testid="input-login-password"
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p data-testid="text-auth-error" className="text-red-400 text-sm text-center bg-red-400/10 border border-red-400/20 rounded-lg py-2 px-3">
                  {error}
                </p>
              )}

              <Button
                data-testid="button-login-submit"
                type="submit"
                className="w-full h-12 bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-black text-sm uppercase tracking-widest rounded-xl transition-all"
              >
                <LogIn className="w-4 h-4 mr-2" />
                Log In
              </Button>

              <p className="text-center text-sm text-gray-500">
                No account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("signup")}
                  className="text-[#00FF41] hover:underline font-medium"
                >
                  Sign up for free
                </button>
              </p>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="signup-username" className="text-gray-300 text-xs uppercase tracking-widest">
                  Username
                </Label>
                <Input
                  id="signup-username"
                  data-testid="input-signup-username"
                  type="text"
                  autoComplete="username"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="CasinoKing"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-email" className="text-gray-300 text-xs uppercase tracking-widest">
                  Email
                </Label>
                <Input
                  id="signup-email"
                  data-testid="input-signup-email"
                  type="email"
                  autoComplete="email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="your@email.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-password" className="text-gray-300 text-xs uppercase tracking-widest">
                  Password
                </Label>
                <Input
                  id="signup-password"
                  data-testid="input-signup-password"
                  type="password"
                  autoComplete="new-password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="Min. 6 characters"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="signup-confirm" className="text-gray-300 text-xs uppercase tracking-widest">
                  Confirm Password
                </Label>
                <Input
                  id="signup-confirm"
                  data-testid="input-signup-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={signupConfirm}
                  onChange={(e) => setSignupConfirm(e.target.value)}
                  className="bg-[#111] border-[#333] text-white focus:border-[#00FF41] focus:ring-[#00FF41]/20 h-12"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p data-testid="text-auth-error" className="text-red-400 text-sm text-center bg-red-400/10 border border-red-400/20 rounded-lg py-2 px-3">
                  {error}
                </p>
              )}

              <Button
                data-testid="button-signup-submit"
                type="submit"
                className="w-full h-12 bg-[#00FF41] hover:bg-[#00FF41]/90 text-black font-black text-sm uppercase tracking-widest rounded-xl transition-all"
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </Button>

              <p className="text-center text-sm text-gray-500">
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="text-[#00FF41] hover:underline font-medium"
                >
                  Log in
                </button>
              </p>
            </form>
          )}
        </div>

        <div className="px-8 pb-6 text-center">
          <p className="text-xs text-gray-600">
            No real money involved. 100% free virtual currency.
          </p>
        </div>
      </div>
    </div>
  );
}
