"use client";

import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

// UI primitives reused from shadcn stack
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogIn,
  ShieldCheck,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [mfaRequired, setMfaRequired] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [totpCode, setTotpCode] = useState("");
  const [challengeId, setChallengeId] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [step, setStep] = useState<
    "login" | "emailOtp" | "mfa" | "enroll" | "done"
  >(
    "login"
  );
  const [qrSvg, setQrSvg] = useState<string>("");

  const supabase = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    return createClient(url, key, {
      auth: { persistSession: true, autoRefreshToken: true },
    });
  }, []);

  useEffect(() => {
    // If already logged in, redirect
    (async () => {
      const { data } = await supabase.auth.getUser();
      if (data.user) router.replace("/admin");
    })();
  }, [router, supabase]);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;

      // After password sign-in, send email OTP code for second-step verification
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin + "/admin/login", shouldCreateUser: false },
      });
      if (otpErr) throw otpErr;
      setStep("emailOtp");
      return;
    } catch (err: any) {
      setError(err?.message || "Failed to sign in");
    } finally {
      setLoading(false);
    }
  };

  const handleEnrollTotpVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (!factorId) throw new Error("Missing factorId");
      const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({
        factorId,
      });
      if (chErr) throw chErr;
      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: ch!.id,
        code: totpCode.trim(),
      });
      if (verifyErr) throw verifyErr;
      setStep("done");
      router.replace("/admin");
    } catch (err: any) {
      setError(err?.message || "Failed to enable Authenticator");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyTotp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (!factorId) throw new Error("No TOTP factor found");
      // Challenge fresh each submit to avoid stale challengeId
      const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({
        factorId,
      });
      if (chErr) throw chErr;
      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: ch!.id,
        code: totpCode.trim(),
      });
      if (verifyErr) throw verifyErr;
      setStep("done");
      router.replace("/admin");
    } catch (err: any) {
      setError(err?.message || "Invalid code");
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      // Send a one-time email OTP for the current user email
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: window.location.origin + "/admin/login" },
      });
      if (otpErr) throw otpErr;
    } catch (err: any) {
      setError(err?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyEmailOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        type: "email",
        email,
        token: otpCode.trim(),
      });
      if (error) throw error;
      if (data?.user) router.replace("/admin");
    } catch (err: any) {
      setError(err?.message || "Invalid email OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-background via-muted to-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl border-border/60">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <CardTitle>Admin Sign In</CardTitle>
              <CardDescription>
                Access the MHCloth admin dashboard
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="h-4 w-4" />
              <span>{error}</span>
            </div>
          )}

          {step === "login" && (
            <form onSubmit={handleEmailSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                <LogIn className="mr-2 h-4 w-4" />{" "}
                {loading ? "Signing in..." : "Sign In"}
              </Button>
              <div className="text-xs text-muted-foreground text-center">
                Protected by Supabase Auth with MFA
              </div>
            </form>
          )}

          {step === "mfa" && (
            <div className="space-y-5">
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm text-muted-foreground">
                  Additional verification required.
                </p>
                <p className="text-sm">
                  Enter code from your authenticator app or request an email
                  OTP.
                </p>
              </div>
              <form onSubmit={handleVerifyTotp} className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="totp">Authenticator code</Label>
                  <Input
                    id="totp"
                    inputMode="numeric"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123 456"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  <KeyRound className="mr-2 h-4 w-4" /> Verify with
                  Authenticator
                </Button>
              </form>
              <div className="relative space-y-3">
                <div className="my-2 text-center text-xs text-muted-foreground">
                  OR
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleSendEmailOtp}
                  disabled={loading}
                >
                  Send email OTP
                </Button>
                <form onSubmit={handleVerifyEmailOtp} className="space-y-2">
                  <div className="space-y-2">
                    <Label htmlFor="emailOtp">Email OTP</Label>
                    <Input
                      id="emailOtp"
                      inputMode="numeric"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="Enter 6-digit code"
                    />
                  </div>
                  <Button
                    type="submit"
                    variant="secondary"
                    className="w-full"
                    disabled={loading}
                  >
                    Verify email OTP
                  </Button>
                </form>
              </div>
            </div>
          )}

          {step === "emailOtp" && (
            <div className="space-y-5">
              <div className="rounded-lg border bg-card p-4">
                <p className="text-sm">We sent a verification code to</p>
                <p className="text-sm font-medium">{email}</p>
              </div>
              <form onSubmit={handleVerifyEmailOtp} className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="emailOtp">Email OTP</Label>
                  <Input
                    id="emailOtp"
                    inputMode="numeric"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Enter 6-digit code"
                  />
                </div>
                <div className="flex gap-2">
                  <Button type="submit" className="w-full" disabled={loading}>
                    Verify and Continue
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendEmailOtp}
                    disabled={loading}
                  >
                    Resend
                  </Button>
                </div>
              </form>
            </div>
          )}

          {step === "enroll" && (
            <div className="space-y-5">
              <div className="rounded-lg border bg-card p-4 space-y-2">
                <p className="text-sm font-medium">Set up Authenticator</p>
                <p className="text-sm text-muted-foreground">
                  Scan this QR code in Google Authenticator, 1Password, or
                  Authy, then enter the 6-digit code.
                </p>
                {qrSvg && (
                  // Supabase returns SVG markup; render via dangerouslySetInnerHTML is messy; use img with data URL
                  <img
                    alt="Authenticator QR"
                    src={`data:image/svg+xml;utf8,${encodeURIComponent(qrSvg)}`}
                    className="mx-auto h-44 w-44"
                  />
                )}
              </div>
              <form onSubmit={handleEnrollTotpVerify} className="space-y-3">
                <div className="space-y-2">
                  <Label htmlFor="totpEnroll">6-digit code</Label>
                  <Input
                    id="totpEnroll"
                    inputMode="numeric"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value)}
                    placeholder="123 456"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  <KeyRound className="mr-2 h-4 w-4" /> Enable and Continue
                </Button>
              </form>
            </div>
          )}

          {step === "done" && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Verified. Redirecting...
            </div>
          )}

          <div className="mt-6 text-center text-xs text-muted-foreground">
            <Link className="hover:underline" href="/">
              Back to site
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
