import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { api, ApiError } from "@/lib/apiClient";
import { useAuthStore } from "@/store/authStore";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import {
  Briefcase,
  Megaphone,
  UtensilsCrossed,
  CalendarDays,
  Code2,
  GraduationCap,
  ShoppingBag,
  User as UserIcon,
  Building2,
  QrCode,
} from "lucide-react";
import { BrandMark } from "@/components/shared/BrandMark";

const USER_TYPES = [
  { value: "business", label: "Business", icon: Briefcase },
  { value: "marketing", label: "Marketing", icon: Megaphone },
  { value: "restaurant", label: "Restaurant", icon: UtensilsCrossed },
  { value: "event", label: "Event", icon: CalendarDays },
  { value: "developer", label: "Developer", icon: Code2 },
  { value: "education", label: "Education", icon: GraduationCap },
  { value: "ecommerce", label: "E-commerce", icon: ShoppingBag },
  { value: "personal", label: "Personal", icon: UserIcon },
  { value: "agency", label: "Agency", icon: Building2 },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [userType, setUserType] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const { toast } = useToast();

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  async function handleFinish() {
    setSubmitting(true);
    try {
      const res = await api.post<{ user: any }>("/auth/onboarding", { name, company, userType });
      setUser(res.user);
      toast({ variant: "success", title: "You're all set", description: "Let's create your first QR code." });
      navigate("/app/create");
    } catch (err) {
      toast({
        variant: "destructive",
        title: "Couldn't save your details",
        description: err instanceof ApiError ? err.message : "Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4 py-10">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="mb-8 flex justify-center"><BrandMark /></div>

        <Progress value={progress} className="mb-8" />

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h1 className="text-2xl font-bold tracking-tight">Welcome to QRForge</h1>
              <p className="text-sm text-muted-foreground mt-1.5 mb-6">Let's personalize your workspace. What's your name?</p>
              <div className="space-y-1.5">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Rivera" autoFocus />
              </div>
              <Button className="w-full mt-6" size="lg" disabled={name.trim().length < 2} onClick={() => setStep(2)}>
                Continue
              </Button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h1 className="text-2xl font-bold tracking-tight">Your organization</h1>
              <p className="text-sm text-muted-foreground mt-1.5 mb-6">Optional — this helps us tailor your dashboard.</p>
              <div className="space-y-1.5">
                <Label htmlFor="company">Company / organization</Label>
                <Input id="company" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Inc." autoFocus />
              </div>
              <div className="flex gap-2 mt-6">
                <Button variant="outline" className="flex-1" size="lg" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button className="flex-1" size="lg" onClick={() => setStep(3)}>
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.2 }}>
              <h1 className="text-2xl font-bold tracking-tight">What will you use QRForge for?</h1>
              <p className="text-sm text-muted-foreground mt-1.5 mb-6">Pick the option that fits best.</p>
              <div className="grid grid-cols-3 gap-2.5">
                {USER_TYPES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setUserType(t.value)}
                    aria-pressed={userType === t.value}
                    className={cn(
                      "flex flex-col items-center justify-center gap-2 rounded-xl border p-3.5 text-xs font-medium transition-all",
                      userType === t.value
                        ? "border-primary-600 bg-primary-50 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300"
                        : "border-border hover:bg-secondary"
                    )}
                  >
                    <t.icon className="h-5 w-5" />
                    {t.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-2 mt-6">
                <Button variant="outline" className="flex-1" size="lg" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button className="flex-1" size="lg" disabled={!userType} loading={submitting} onClick={handleFinish}>
                  Finish setup
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
