import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, ApiError } from "@/lib/apiClient";
import { useToast } from "@/components/ui/use-toast";

interface FormData {
  password: string;
  confirmPassword: string;
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormData>();
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const password = watch("password");

  async function onSubmit(data: FormData) {
    if (!token) {
      toast({ variant: "destructive", title: "Missing reset token", description: "Please use the link from your email." });
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/auth/reset-password", { token, password: data.password });
      toast({ variant: "success", title: "Password updated", description: "You can now log in with your new password." });
      navigate("/login");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't reset password",
        description: err instanceof ApiError ? err.message : "The reset link may have expired.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">Set a new password</h1>
      <p className="text-sm text-muted-foreground mt-1.5">Choose a strong password for your account.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="password">New password</Label>
          <Input
            id="password"
            autoComplete="new-password"
            type="password"
            placeholder="••••••••"
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "At least 8 characters" },
              pattern: { value: /^(?=.*[A-Z])(?=.*[0-9]).+$/, message: "Needs an uppercase letter and a number" },
            })}
          />
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            autoComplete="new-password"
            type="password"
            placeholder="••••••••"
            {...register("confirmPassword", {
              required: "Please confirm your password",
              validate: (v) => v === password || "Passwords don't match",
            })}
          />
          {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Reset password
        </Button>
      </form>

      <Link to="/login" className="text-sm font-semibold text-primary-600 hover:underline mt-6 inline-block">
        Back to log in
      </Link>
    </div>
  );
}
