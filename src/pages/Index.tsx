import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { BookOpen, CheckCircle, Users, GraduationCap, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { AnimatedSection } from "@/components/AnimatedSection";

const stats = [
  { label: "Students Enrolled", value: "4,280", icon: Users },
  { label: "Courses Offered", value: "186", icon: BookOpen },
  { label: "Faculty Members", value: "93", icon: GraduationCap },
];

const steps = [
  {
    number: "01",
    title: "Enroll",
    description: "Browse the catalog and apply for courses that match your academic goals.",
  },
  {
    number: "02",
    title: "Approve",
    description: "Faculty reviews your application and grants access to the course materials.",
  },
  {
    number: "03",
    title: "Learn",
    description: "Access lectures, readings, and assignments through your personal classroom.",
  },
];

const Index = () => {
  const { isAuthenticated, user } = useAuth();
  const dashboardLink = user?.role === "teacher" ? "/teacher/dashboard" : "/dashboard";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden pt-32 pb-20 md:pt-44 md:pb-32">
        {/* Background gradient decorative blob */}
        <div className="absolute top-1/2 left-1/2 -z-10 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-3xl" />
        
        <AnimatedSection direction="up" className="mx-auto max-w-5xl px-6 text-center">
          <p className="mb-4 text-sm font-semibold tracking-widest uppercase text-primary">
            University Learning Platform
          </p>
          <h1 className="text-balance text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground md:text-6xl lg:text-7xl">
            The smarter way to manage course enrollment
          </h1>
          <p className="text-pretty mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            EduEnroll streamlines the entire registration workflow — from course discovery and seat applications to faculty approval and secure content delivery.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {isAuthenticated ? (
              <Button asChild size="lg" className="h-12 px-8 text-base font-semibold active:scale-[0.97] transition-all hover:shadow-lg hover:shadow-primary/20">
                <Link to={dashboardLink}>
                  Go to Dashboard <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild size="lg" className="h-12 px-8 text-base font-semibold active:scale-[0.97] transition-all hover:shadow-lg hover:shadow-primary/20">
                  <Link to="/signup">Get Started</Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="h-12 px-8 text-base font-semibold active:scale-[0.97] transition-all glass hover:bg-white/90">
                  <Link to="/login">Sign In</Link>
                </Button>
              </>
            )}
          </div>
        </AnimatedSection>
      </section>

      {/* Stats */}
      <section className="border-y bg-secondary/40 relative">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-8 px-6 py-12 md:flex-row md:py-16">
          {stats.map((s, i) => (
            <AnimatedSection key={s.label} direction="up" delay={i * 0.1}>
              <div className="flex items-center gap-4 group">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                  <s.icon className="h-6 w-6 text-primary transition-transform group-hover:scale-110" />
                </div>
                <div>
                  <p className="text-2xl font-bold tabular-nums text-foreground">{s.value}</p>
                  <p className="text-sm text-muted-foreground">{s.label}</p>
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="py-20 md:py-28 relative">
        <div className="mx-auto max-w-5xl px-6">
          <AnimatedSection direction="up">
            <h2 className="text-balance text-center text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              How it works
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-center text-muted-foreground">
              Three simple steps from discovery to your first lecture.
            </p>
          </AnimatedSection>
          
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <AnimatedSection key={step.number} direction="up" delay={i * 0.15}>
                <div className="group relative rounded-2xl border bg-card/50 glass p-8 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5">
                  <span className="text-5xl font-extrabold text-primary/10 transition-colors group-hover:text-primary/20">{step.number}</span>
                  <h3 className="mt-3 text-xl font-semibold text-foreground">{step.title}</h3>
                  <p className="mt-2 text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <AnimatedSection direction="none" className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 px-6 md:flex-row">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-primary" />
            <span className="font-semibold text-foreground">EduEnroll</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 EduEnroll. All rights reserved.</p>
          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-sm">Privacy</a>
            <a href="#" className="hover:text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-sm">Terms</a>
            <a href="#" className="hover:text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none rounded-sm">Contact</a>
          </div>
        </AnimatedSection>
      </footer>
    </div>
  );
};

export default Index;
