import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckSquare,
  Shield,
  Star,
  TrendingUp,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "../../hooks/useAuth";

interface FeatureItem {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: string;
  bg: string;
}

const features: FeatureItem[] = [
  {
    icon: TrendingUp,
    title: "Lead Management",
    description:
      "Track every lead through your pipeline with customizable stages, status updates, and automated follow-up reminders.",
    color: "text-primary",
    bg: "bg-primary/10 group-hover:bg-primary/20",
  },
  {
    icon: Users,
    title: "Contact Tracking",
    description:
      "Centralize all your customer data in one place. Link contacts to leads and keep every interaction documented.",
    color: "text-accent",
    bg: "bg-accent/10 group-hover:bg-accent/20",
  },
  {
    icon: CheckSquare,
    title: "Task Automation",
    description:
      "Never miss a follow-up. Assign tasks, set due dates, and receive deadline alerts to keep your team on track.",
    color: "text-primary",
    bg: "bg-primary/10 group-hover:bg-primary/20",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description:
      "Visualize your sales performance with real-time charts, conversion rates, and revenue forecasts at a glance.",
    color: "text-accent",
    bg: "bg-accent/10 group-hover:bg-accent/20",
  },
  {
    icon: Shield,
    title: "Role-Based Access",
    description:
      "Admins see everything. Team members see what they need. Granular permissions keep your data secure.",
    color: "text-primary",
    bg: "bg-primary/10 group-hover:bg-primary/20",
  },
  {
    icon: Zap,
    title: "Instant Performance",
    description:
      "Built on the Internet Computer — your data is always available with sub-second response times globally.",
    color: "text-accent",
    bg: "bg-accent/10 group-hover:bg-accent/20",
  },
];

const testimonials = [
  {
    name: "Sarah Kim",
    role: "VP Sales, VertexTech",
    quote:
      "Nexus CRM cut our lead response time by 40%. The pipeline view is exactly what our team needed.",
    rating: 5,
    initials: "SK",
  },
  {
    name: "Marcus Thompson",
    role: "Founder, GrowthCo",
    quote:
      "Finally a CRM that's fast enough to keep up with us. Onboarded the whole team in under an hour.",
    rating: 5,
    initials: "MT",
  },
  {
    name: "Nina Patel",
    role: "Head of Business Dev, Alpha Ventures",
    quote:
      "The task management integration with lead tracking is a game changer for managing complex deals.",
    rating: 5,
    initials: "NP",
  },
];

const stats = [
  { value: "3,842", label: "Active Leads" },
  { value: "94%", label: "Team Adoption" },
  { value: "+34%", label: "Pipeline Growth" },
  { value: "$145K", label: "Avg. Monthly Deals" },
];

export default function Landing() {
  const { login, isLoading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleCTA = () => {
    if (isAuthenticated) {
      navigate({ to: "/dashboard" });
    } else {
      login();
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ── Navigation ── */}
      <header
        className="sticky top-0 z-50 bg-card border-b border-border shadow-subtle"
        data-ocid="landing.header"
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Users className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-lg text-foreground tracking-tight">
              Nexus CRM
            </span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("features")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
              data-ocid="landing.nav.features_link"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() =>
                document
                  .getElementById("testimonials")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
              data-ocid="landing.nav.testimonials_link"
            >
              Testimonials
            </button>
          </nav>

          {/* Sign In */}
          <Button
            onClick={handleCTA}
            disabled={isLoading}
            data-ocid="landing.nav.signin_button"
            className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold transition-smooth"
          >
            {isLoading
              ? "Loading..."
              : isAuthenticated
                ? "Go to Dashboard"
                : "Sign In"}
          </Button>
        </div>
      </header>

      {/* ── Hero ── */}
      <section
        className="relative bg-card overflow-hidden"
        data-ocid="landing.hero.section"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-32 -right-32 w-[600px] h-[600px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-[400px] h-[400px] rounded-full bg-accent/5 blur-3xl" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 py-20 lg:py-28 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 bg-accent/10 text-accent rounded-full px-3 py-1 text-sm font-medium mb-6 border border-accent/20">
              <Zap className="w-3.5 h-3.5" />
              Powered by Internet Computer
            </div>
            <h1 className="text-5xl lg:text-[3.5rem] font-display font-bold text-foreground leading-[1.1] tracking-tight">
              Manage Your Sales Pipeline{" "}
              <span className="text-primary">with Confidence</span>
            </h1>
            <p className="text-lg text-muted-foreground mt-6 leading-relaxed max-w-lg">
              The modern CRM for high-performance teams. Track leads, manage
              contacts, automate tasks, and close more deals — all in one
              platform.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-8">
              <Button
                size="lg"
                onClick={handleCTA}
                disabled={isLoading}
                data-ocid="landing.hero.primary_button"
                className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold gap-2 text-base px-8 transition-smooth"
              >
                {isLoading ? (
                  "Loading..."
                ) : isAuthenticated ? (
                  "Go to Dashboard"
                ) : (
                  <>
                    Get Started
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="lg"
                data-ocid="landing.hero.features_button"
                className="font-medium text-base transition-smooth"
                onClick={() =>
                  document
                    .getElementById("features")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                See Features
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              No credit card required · Authenticated via Internet Identity
            </p>
          </motion.div>

          {/* Right: dashboard preview */}
          <motion.div
            className="relative hidden lg:block"
            initial={{ opacity: 0, x: 32 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut", delay: 0.15 }}
          >
            <div className="rounded-2xl overflow-hidden shadow-elevated border border-border">
              <img
                src="/assets/generated/crm-dashboard-preview.dim_1200x800.png"
                alt="Nexus CRM Dashboard Preview"
                className="w-full h-auto object-cover"
              />
            </div>
            {/* Floating stat — conversion */}
            <div className="absolute -bottom-5 -left-5 bg-card rounded-xl shadow-elevated border border-border p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground leading-none mb-0.5">
                  Conversion Rate
                </p>
                <p className="text-sm font-bold text-foreground">+34.8%</p>
              </div>
            </div>
            {/* Floating stat — tasks */}
            <div className="absolute -top-5 -right-5 bg-card rounded-xl shadow-elevated border border-border p-3.5 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                <CheckSquare className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-[11px] text-muted-foreground leading-none mb-0.5">
                  Tasks Completed
                </p>
                <p className="text-sm font-bold text-foreground">
                  1,247 this month
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Stats bar ── */}
      <section className="bg-primary py-10" data-ocid="landing.stats.section">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-0 divide-y-0 lg:divide-x lg:divide-primary-foreground/20">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                className="flex flex-col items-center text-center lg:px-8"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <span className="text-3xl font-display font-bold text-primary-foreground">
                  {s.value}
                </span>
                <span className="text-sm text-primary-foreground/70 mt-1">
                  {s.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section
        id="features"
        className="bg-muted/30 py-24"
        data-ocid="landing.features.section"
      >
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <h2 className="text-4xl font-display font-bold text-foreground tracking-tight">
              Everything your team needs to close deals
            </h2>
            <p className="text-muted-foreground mt-4 text-lg max-w-2xl mx-auto">
              Nexus CRM combines lead tracking, contact management, and task
              automation in one intuitive platform.
            </p>
          </motion.div>

          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            data-ocid="landing.features.list"
          >
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                data-ocid={`landing.features.item.${i + 1}`}
                className="bg-card rounded-xl p-6 border border-border shadow-subtle hover:shadow-elevated transition-smooth group cursor-default"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.5 }}
              >
                <div
                  className={`w-12 h-12 rounded-xl ${feature.bg} flex items-center justify-center mb-4 transition-smooth`}
                >
                  <feature.icon className={`w-5 h-5 ${feature.color}`} />
                </div>
                <h3 className="font-display font-semibold text-foreground mb-2">
                  {feature.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Testimonials ── */}
      <section
        id="testimonials"
        className="bg-background py-24"
        data-ocid="landing.testimonials.section"
      >
        <div className="max-w-6xl mx-auto px-6">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <h2 className="text-4xl font-display font-bold text-foreground tracking-tight">
              Trusted by sales teams
            </h2>
            <p className="text-muted-foreground mt-4 text-lg">
              Hear from the teams using Nexus CRM to close more deals.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.name}
                data-ocid={`landing.testimonials.item.${i + 1}`}
                className="bg-card rounded-xl p-6 border border-border shadow-subtle flex flex-col"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <div className="flex gap-0.5 mb-4">
                  {Array.from({ length: t.rating }, (_, si) => (
                    <Star
                      key={`star-${t.name}-${si}`}
                      className="w-4 h-4 fill-accent text-accent"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed mb-5 flex-1">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-xs font-bold text-primary-foreground shrink-0">
                    {t.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">
                      {t.name}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.role}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-primary py-24" data-ocid="landing.cta.section">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
          >
            <h2 className="text-4xl font-display font-bold text-primary-foreground mb-4 tracking-tight">
              Join your team today
            </h2>
            <p className="text-primary-foreground/75 text-lg mb-10 max-w-lg mx-auto">
              Start managing your leads and contacts in minutes — no setup
              required, no credit card needed.
            </p>
            <Button
              size="lg"
              onClick={handleCTA}
              disabled={isLoading}
              data-ocid="landing.cta.primary_button"
              className="bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base px-10 gap-2 transition-smooth"
            >
              {isLoading ? (
                "Loading..."
              ) : isAuthenticated ? (
                "Go to Dashboard"
              ) : (
                <>
                  Get Started Free
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
            <p className="text-primary-foreground/50 text-sm mt-4">
              Authenticated securely via Internet Identity
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        className="bg-card border-t border-border py-10"
        data-ocid="landing.footer"
      >
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Brand */}
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                <Users className="w-3.5 h-3.5 text-primary-foreground" />
              </div>
              <div>
                <span className="font-display font-bold text-foreground">
                  Nexus CRM
                </span>
                <p className="text-xs text-muted-foreground leading-none mt-0.5">
                  Sales pipeline, simplified.
                </p>
              </div>
            </div>

            {/* Links */}
            <nav className="flex items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("features")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                data-ocid="landing.footer.features_link"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById("testimonials")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
                data-ocid="landing.footer.testimonials_link"
              >
                Testimonials
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCTA}
                disabled={isLoading}
                data-ocid="landing.footer.signin_button"
                className="text-sm text-muted-foreground hover:text-foreground px-0"
              >
                Sign In
              </Button>
            </nav>
          </div>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} Nexus CRM. Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
