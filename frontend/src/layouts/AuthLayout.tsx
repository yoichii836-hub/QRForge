import { Outlet, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { BrandMark } from "@/components/shared/BrandMark";
import { BarChart3, CheckCircle2, QrCode, ShieldCheck } from "lucide-react";

export function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[minmax(0,0.9fr)_minmax(480px,1.1fr)]">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-20">
        <Link to="/" className="mb-10 w-fit">
          <BrandMark />
        </Link>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="w-full max-w-md mx-auto lg:mx-0">
          <Outlet />
        </motion.div>
      </div>

      <div className="relative hidden overflow-hidden bg-slate-950 px-14 py-16 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)", backgroundSize: "42px 42px" }} />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-primary-600/20 blur-3xl" />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 mx-auto w-full max-w-lg"
        >
          <div className="mb-10 flex items-center gap-2 text-sm font-medium text-slate-300"><QrCode className="h-4 w-4 text-primary-400" /> QR operations for modern teams</div>
          <h2 className="max-w-md text-4xl font-semibold leading-tight tracking-[-0.03em]">Create once. Track every scan.</h2>
          <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">Build branded QR experiences, keep destinations flexible, and give your team one reliable place to manage performance.</p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              { icon: CheckCircle2, label: "Brand-safe QR design" },
              { icon: BarChart3, label: "Real scan analytics" },
              { icon: ShieldCheck, label: "Secure team access" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2.5 text-sm text-slate-200"><Icon className="h-4 w-4 text-primary-400" />{label}</div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
