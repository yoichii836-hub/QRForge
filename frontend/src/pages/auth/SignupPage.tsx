import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/use-toast";
import { ApiError } from "@/lib/apiClient";
import { Eye, EyeOff } from "lucide-react";

interface FormData {
  name: string;
  email: string;
  password: string;
}

export default function SignupPage() {
  const { register, handleSubmit, formState: { errors }, watch } = useForm<FormData>();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const registerUser = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const { toast } = useToast();
  const password = watch("password") || "";

  async function onSubmit(data: FormData) {
    setSubmitting(true);
    try {
      await registerUser(data.name, data.email, data.password);
      navigate("/onboarding");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't create account",
        description: err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">Create your account</h1>
      <p className="mt-1.5 text-sm text-muted-foreground">Start generating and tracking QR codes in minutes.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" autoComplete="name" placeholder="Alex Rivera" {...register("name", { required: "Name is required", minLength: { value: 2, message: "Too short" } })} />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" autoComplete="email" type="email" placeholder="you@company.com" {...register("email", { required: "Email is required" })} />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
          <Input
            id="password"
            autoComplete="new-password"
            type={showPassword ? "text" : "password"}
            placeholder="••••••••"
            {...register("password", {
              required: "Password is required",
              minLength: { value: 8, message: "At least 8 characters" },
              pattern: { value: /^(?=.*[A-Z])(?=.*[0-9]).+$/, message: "Needs an uppercase letter and a number" },
            })}
          />
          <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
          <PasswordStrength password={password} />
        </div>

        <Button type="submit" className="w-full" size="lg" loading={submitting}>
          Create account
        </Button>
      </form>

      <p className="text-sm text-muted-foreground text-center mt-6">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary-600 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const checks = [password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password)];
  const score = checks.filter(Boolean).length;
  const colors = ["bg-red-500", "bg-amber-500", "bg-amber-500", "bg-green-500"];
  return (
    <div className="flex gap-1 pt-2" aria-label={`Password strength: ${score} of 3 checks complete`}>
      {[0, 1, 2].map((i) => (
        <div key={i} className={`h-1 flex-1 rounded-full ${i < score ? colors[score] : "bg-secondary"}`} />
      ))}
    </div>
  );
}
