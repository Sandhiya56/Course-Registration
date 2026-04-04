import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, UserRole } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, MailCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { 
      duration: 0.4, 
      when: "beforeChildren",
      staggerChildren: 0.1 
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 }
};

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      toast({ title: "Please fill in all fields", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" });
      return;
    }
    setLoading(true);
    const result = await signup(name, email, password, role);
    setLoading(false);

    if (!result.success) {
      toast({ title: "Signup failed", description: "This email may already be registered.", variant: "destructive" });
      return;
    }

    if (result.needsConfirmation) {
      setConfirmationSent(true);
    } else {
      toast({ title: "Account created!", description: "Welcome to EduEnroll." });
      navigate(role === "teacher" ? "/teacher/dashboard" : "/dashboard");
    }
  };

  if (confirmationSent) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[100px]" />
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          <Card className="w-full shadow-2xl glass border-white/40 dark:border-white/10">
            <CardContent className="flex flex-col items-center py-12 text-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 shadow-inner">
                <MailCheck className="h-10 w-10 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-foreground">Check your email</h2>
              <p className="text-muted-foreground leading-relaxed">
                We've sent a confirmation link to <strong className="text-foreground">{email}</strong>.<br/>
                Click the link in the email to activate your account and sign in.
              </p>
              <p className="text-xs text-muted-foreground/80 mt-2">
                Didn't receive it? Check your spam folder.
              </p>
              <Button variant="outline" onClick={() => navigate("/login")} className="mt-4 active:scale-[0.98] transition-all hover:bg-white/90 glass">
                Go to Sign In
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 right-1/4 -z-10 h-[500px] w-[500px] translate-x-1/4 -translate-y-1/4 rounded-full bg-primary/10 blur-[100px]" />
      <div className="absolute bottom-1/4 left-1/4 -z-10 h-[400px] w-[400px] -translate-x-1/4 translate-y-1/2 rounded-full bg-accent/20 blur-[100px]" />
      
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-md"
      >
        <Card className="w-full shadow-2xl glass border-white/40 dark:border-white/10">
          <CardHeader className="text-center">
            <motion.div variants={itemVariants} className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 shadow-inner">
              <GraduationCap className="h-7 w-7 text-primary" />
            </motion.div>
            <motion.div variants={itemVariants}>
              <CardTitle className="text-2xl font-bold tracking-tight">Create an account</CardTitle>
            </motion.div>
            <motion.div variants={itemVariants}>
              <CardDescription>Join EduEnroll and start learning</CardDescription>
            </motion.div>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" placeholder="Jane Doe" value={name} onChange={(e) => setName(e.target.value)} className="transition-all focus-visible:ring-primary/30" />
              </motion.div>
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="you@uni.edu" value={email} onChange={(e) => setEmail(e.target.value)} className="transition-all focus-visible:ring-primary/30" />
              </motion.div>
              <motion.div variants={itemVariants} className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} className="transition-all focus-visible:ring-primary/30" />
              </motion.div>
              <motion.div variants={itemVariants} className="space-y-3 pt-2">
                <Label className="text-sm font-semibold text-foreground/80">I am a</Label>
                <div className="flex gap-3">
                  {(["student", "teacher"] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 rounded-xl border px-4 py-3 text-sm font-semibold capitalize transition-all active:scale-[0.98] ${
                        role === r 
                        ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20" 
                        : "border-border/60 bg-white/50 dark:bg-black/20 text-muted-foreground hover:border-primary/40 hover:bg-white/80"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </motion.div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 mt-2">
              <motion.div variants={itemVariants} className="w-full">
                <Button type="submit" className="w-full h-11 active:scale-[0.98] transition-all hover:shadow-lg hover:shadow-primary/25" disabled={loading}>
                  {loading ? "Creating account…" : "Create Account"}
                </Button>
              </motion.div>
              <motion.div variants={itemVariants}>
                <p className="text-sm text-muted-foreground text-center">
                  Already have an account?{" "}
                  <Link to="/login" className="font-semibold text-primary hover:underline hover:text-primary/80 transition-colors">Sign in</Link>
                </p>
              </motion.div>
            </CardFooter>
          </form>
        </Card>
      </motion.div>
    </div>
  );
};

export default Signup;
