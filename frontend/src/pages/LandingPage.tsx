import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  QrCode,
  ArrowRight,
  Palette,
  BarChart3,
  Layers,
  Users,
  Sparkles,
  Wifi,
  UserSquare2,
  UtensilsCrossed,
  Check,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { BrandMark } from "@/components/shared/BrandMark";

const FEATURES = [
  { icon: Palette, title: "Full Customization", desc: "Colors, gradients, dot styles, eyes, frames, and logos — every pixel is yours to design." },
  { icon: QrCode, title: "Dynamic QR Codes", desc: "Change the destination anytime. The printed code never needs to change." },
  { icon: BarChart3, title: "Real Analytics", desc: "Track scans by device, browser, OS, and location — all from real data, never fabricated." },
  { icon: Layers, title: "Bulk Generation", desc: "Generate hundreds of QR codes at once from a CSV, exported as a ready-to-print ZIP." },
  { icon: Users, title: "Team Workspaces", desc: "Invite your team with owner, admin, editor, and viewer roles." },
  { icon: Sparkles, title: "AI Assistant", desc: "Get design and strategy recommendations tailored to your use case." },
];

const USE_CASES = [
  { icon: UtensilsCrossed, label: "Restaurants", desc: "Contactless menus that update instantly." },
  { icon: Users, label: "Events", desc: "Check-ins, agendas, and RSVPs in one scan." },
  { icon: Wifi, label: "Guest WiFi", desc: "Skip the typed passwords entirely." },
  { icon: UserSquare2, label: "Networking", desc: "Share contact info instantly at events." },
];

const PLANS = [
  { name: "Free", price: 0, features: ["Basic QR generation", "PNG export", "Basic customization", "Up to 5 QR codes"] },
  { name: "Pro", price: 15, popular: true, features: ["Dynamic QR", "Full analytics", "Bulk generation", "SVG/PDF export", "Brand kit"] },
  { name: "Business", price: 49, features: ["Team workspaces", "Campaigns", "Advanced analytics", "Role permissions", "Advanced brand controls"] },
];

const FAQS = [
  { q: "Is there a free plan?", a: "Yes — the Free plan supports basic static QR generation with PNG export at no cost." },
  { q: "Can I change a QR code's destination after printing it?", a: "Yes, with Dynamic QR codes. The printed image stays the same; you update where it points from your dashboard anytime." },
  { q: "Do you fabricate analytics data?", a: "Never. All analytics come from real recorded scans. If you haven't received scans yet, your dashboard will show zero, not invented numbers." },
  { q: "Can my team collaborate?", a: "Yes — Business-plan workspaces support team members with Owner, Admin, Editor, and Viewer roles." },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-sm">
        <div className="container flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <BrandMark compact />
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#use-cases" className="hover:text-foreground transition-colors">Use Cases</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" asChild><Link to="/login">Log in</Link></Button>
            <Button asChild><Link to="/signup">Get Started</Link></Button>
          </div>

          <button type="button" aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden" onClick={() => setMobileMenuOpen((o) => !o)}>
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border px-4 py-4 space-y-3">
            <a href="#features" className="block text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>Features</a>
            <a href="#pricing" className="block text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>Pricing</a>
            <a href="#faq" className="block text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>FAQ</a>
            <div className="flex gap-2 pt-2">
              <Button variant="outline" className="flex-1" asChild><Link to="/login">Log in</Link></Button>
              <Button className="flex-1" asChild><Link to="/signup">Get Started</Link></Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border py-20 md:py-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,hsl(var(--primary)/0.10),transparent_42%)]" />
        <div className="container grid max-w-6xl items-center gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
            <span className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-primary-200 bg-primary-50/70 px-3 py-1 text-xs font-medium text-primary-700 dark:border-primary-800 dark:bg-primary-900/30 dark:text-primary-300">
              <Sparkles className="h-3 w-3 text-primary-600" /> Now with AI-powered QR design
            </span>
            <h1 className="text-balance text-4xl font-bold leading-[1.08] tracking-[-0.04em] md:text-6xl">
              QR codes that work as hard as your <span className="text-primary-600">brand.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
              Create, customize, and measure every QR experience from one reliable workspace built for growing teams.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button size="lg" asChild><Link to="/signup">Create QR Code <ArrowRight className="h-4 w-4" /></Link></Button>
              <Button size="lg" variant="outline" asChild><a href="#features">Explore Features</a></Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted-foreground">
              {['No credit card required', 'Real scan analytics', 'Export-ready designs'].map((item) => <span key={item} className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-green-600" />{item}</span>)}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="rounded-2xl border border-border bg-card p-4 shadow-elevated md:p-8"
          >
            <HeroPreview />
          </motion.div>
        </div>
      </section>

      {/* Trusted by / use cases */}
      <section id="use-cases" className="py-16 border-t border-border">
        <div className="container">
          <p className="text-center text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-10">Built for every use case</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {USE_CASES.map((u) => (
              <div key={u.label} className="rounded-xl border border-border bg-card p-5 text-center transition-[border-color,box-shadow,transform] duration-200 motion-standard hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-card">
                <u.icon className="h-6 w-6 mx-auto text-primary-600 mb-3" />
                <p className="font-semibold text-sm">{u.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{u.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 border-t border-border">
        <div className="container">
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="text-3xl font-bold tracking-tight">Everything you need to run QR at scale</h2>
            <p className="mt-3 text-muted-foreground">From single QR codes to enterprise campaigns.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className="rounded-xl border border-border p-6 hover:shadow-card transition-shadow"
              >
                <div className="h-10 w-10 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center mb-4">
                  <f.icon className="h-5 w-5 text-primary-600" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground mt-1.5">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 border-t border-border bg-secondary/30">
        <div className="container">
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="text-3xl font-bold tracking-tight">Simple, transparent pricing</h2>
            <p className="mt-3 text-muted-foreground">Start free. Upgrade as your QR strategy grows.</p>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "relative rounded-2xl border bg-card p-6 transition-[border-color,box-shadow,transform] duration-200 motion-standard hover:-translate-y-0.5 hover:shadow-card",
                  plan.popular ? "border-primary-600 shadow-elevated scale-[1.02]" : "border-border"
                )}
              >
                {plan.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-600 text-white text-[11px] font-semibold px-3 py-1">
                    Most Popular
                  </span>
                )}
                <p className="font-semibold">{plan.name}</p>
                <p className="text-3xl font-bold mt-2">${plan.price}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
                <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2"><Check className="h-4 w-4 mt-0.5 text-green-600 shrink-0" />{f}</li>
                  ))}
                </ul>
                <Button className="w-full mt-6" variant={plan.popular ? "default" : "outline"} asChild>
                  <Link to="/signup">Get Started</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 border-t border-border">
        <div className="container max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-center mb-10">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-xl border border-border p-5">
                <summary className="font-semibold text-sm cursor-pointer list-none flex items-center justify-between">
                  {f.q}
                  <span className="text-muted-foreground group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-sm text-muted-foreground mt-3">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 border-t border-border">
        <div className="container text-center">
          <h2 className="text-3xl font-bold tracking-tight">Ready to create your first QR code?</h2>
          <p className="mt-3 text-muted-foreground">Free to start. No credit card required.</p>
          <Button size="lg" className="mt-6" asChild><Link to="/signup">Get Started Free <ArrowRight className="h-4 w-4" /></Link></Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10">
        <div className="container flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BrandMark compact />
          </div>
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} QRForge. Built as a demonstration project.</p>
        </div>
      </footer>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="grid md:grid-cols-[1fr_1.2fr] gap-6 items-center">
      <div className="rounded-xl bg-gradient-to-br from-primary-600 to-accent-violet p-8 flex items-center justify-center">
        <svg viewBox="0 0 100 100" className="w-40 h-40" fill="white">
          <rect x="8" y="8" width="24" height="24" rx="4" fill="none" stroke="white" strokeWidth="4" />
          <rect x="16" y="16" width="8" height="8" />
          <rect x="68" y="8" width="24" height="24" rx="4" fill="none" stroke="white" strokeWidth="4" />
          <rect x="76" y="16" width="8" height="8" />
          <rect x="8" y="68" width="24" height="24" rx="4" fill="none" stroke="white" strokeWidth="4" />
          <rect x="16" y="76" width="8" height="8" />
          {Array.from({ length: 40 }).map((_, i) => (
            <rect key={i} x={40 + (i % 6) * 8} y={40 + Math.floor(i / 6) * 8} width="6" height="6" opacity={i % 3 === 0 ? 0 : 1} />
          ))}
        </svg>
      </div>
      <div className="text-left space-y-3">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500" />
          <span className="text-xs font-medium text-muted-foreground">Live preview</span>
        </div>
        <div className="h-3 bg-secondary rounded-full w-3/4" />
        <div className="h-3 bg-secondary rounded-full w-1/2" />
        <div className="grid grid-cols-3 gap-2 pt-2">
          {["Square", "Rounded", "Dots"].map((s) => (
            <div key={s} className="rounded-lg border border-border px-3 py-2 text-xs text-center text-muted-foreground">{s}</div>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          <div className="h-8 w-8 rounded-full bg-primary-600" />
          <div className="h-8 w-8 rounded-full bg-accent-violet" />
          <div className="h-8 w-8 rounded-full bg-green-500" />
          <div className="h-8 w-8 rounded-full bg-amber-500" />
        </div>
      </div>
    </div>
  );
}
