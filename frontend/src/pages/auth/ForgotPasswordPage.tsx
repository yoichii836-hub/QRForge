import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/apiClient";
import { CheckCircle2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string }>();
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [demoToken, setDemoToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(data: { email: string }) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.post<{ demoResetToken: string | null }>("/auth/forgot-password", data);
      setSent(true);
      setDemoToken(res.demoResetToken);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
          <CheckCircle2 className="h-6 w-6 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Check your email</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          If an account exists for that address, we've sent password reset instructions.
        </p>
        {demoToken && (
          <div className="mt-6 rounded-lg border border-dashed border-border p-4 text-xs">
            <p className="font-semibold mb-1">Demo mode</p>
            <p className="text-muted-foreground mb-2">No email provider is configured, so here's your reset link directly:</p>
            <Link to={`/reset-password?token=${demoToken}`} className="text-primary-600 font-mono break-all hover:underline">
              /reset-password?token={demoToken}
            </Link>
          </div>
        )}
        <Link to="/login" className="text-sm font-semibold text-primary-600 hover:underline mt-6 inline-block">
          Back to log in
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">Reset your password</h1>
      <p className="text-sm text-muted-foreground mt-1.5">Enter your email and we'll send you reset instructions.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" autoComplete="email" type="email" placeholder="you@company.com" {...register("email", { required: "Email is required" })} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Send reset instructions
        </Button>
      </form>

      <Link to="/login" className="text-sm font-semibold text-primary-600 hover:underline mt-6 inline-block">
        Back to log in
      </Link>
    </div>
  );
}
