import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Users, Clock, BookOpen, Plus, ArrowRight, ChevronRight, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0 }
};

function MetricSkeleton() {
  return (
    <Card className="glass">
      <CardContent className="flex items-center gap-4 p-6">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-10" />
          <Skeleton className="h-3.5 w-24" />
        </div>
      </CardContent>
    </Card>
  );
}

const TeacherDashboard = () => {
  const { user } = useAuth();
  const { getTeacherCourses, getCourseEnrollments, enrollments, loading } = useCourses();

  const myCourses = getTeacherCourses(user?.id || "");
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const myEnrollments = enrollments.filter((e) => myCourseIds.has(e.courseId));
  const pendingCount = myEnrollments.filter((e) => e.status === "pending").length;
  const activeCount = myEnrollments.filter((e) => e.status === "approved").length;

  const metrics = [
    { label: "Active Students", value: activeCount, icon: Users, color: "text-primary", bg: "bg-primary/10 shadow-inner" },
    { label: "Pending Requests", value: pendingCount, icon: Clock, color: "text-amber-600 dark:text-amber-500", bg: "bg-yellow-500/10 shadow-inner" },
    { label: "Total Courses", value: myCourses.length, icon: BookOpen, color: "text-emerald-600 dark:text-emerald-500", bg: "bg-emerald-500/10 shadow-inner" },
  ];

  const recentPending = myEnrollments.filter((e) => e.status === "pending").slice(0, 5);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 -left-64 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <AnimatedSection direction="up" delay={0}>
          <div className="mb-8 flex flex-col gap-1">
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">
              Welcome, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="mt-1 text-lg text-muted-foreground">Here's what's happening with your courses.</p>
          </div>
        </AnimatedSection>

        {/* Metrics */}
        <div className="mb-10">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-3">
              {[...Array(3)].map((_, i) => <MetricSkeleton key={i} />)}
            </div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-4 sm:grid-cols-3"
            >
              {metrics.map((m) => (
                <motion.div key={m.label} variants={itemVariants}>
                  <Card className="glass border-white/40 dark:border-white/10 hover:shadow-lg transition-all hover:-translate-y-1">
                    <CardContent className="flex items-center gap-5 p-6">
                      <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${m.bg}`}>
                        <m.icon className={`h-7 w-7 ${m.color}`} />
                      </div>
                      <div>
                        <p className="text-3xl font-extrabold tabular-nums text-foreground">{m.value}</p>
                        <p className="text-sm font-medium text-muted-foreground mt-0.5">{m.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <AnimatedSection direction="up" delay={0.2}>
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Quick Actions */}
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-widest pl-1">Quick Actions</h2>
              <div className="flex flex-col gap-3">
                <Button asChild className="w-full justify-start h-12 text-sm shadow-md shadow-primary/20 active:scale-[0.98] transition-all">
                  <Link to="/teacher/create-course">
                    <Plus className="mr-2.5 h-4 w-4" /> Create New Course
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start h-12 text-sm glass active:scale-[0.98] transition-all hover:bg-white/80">
                  <Link to="/teacher/applicants">
                    <Users className="mr-2.5 h-4 w-4 text-muted-foreground" /> Review Applicants
                    {pendingCount > 0 && (
                      <Badge variant="outline" className="ml-auto border-yellow-400 text-yellow-600 bg-yellow-50 text-xs">
                        {pendingCount}
                      </Badge>
                    )}
                  </Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start h-12 text-sm glass active:scale-[0.98] transition-all hover:bg-white/80">
                  <Link to="/teacher/my-courses">
                    <BookOpen className="mr-2.5 h-4 w-4 text-muted-foreground" /> My Courses
                    <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground/60" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Pending approvals snapshot */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between px-1">
                <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-widest">
                  Recent Pending
                </h2>
                {recentPending.length > 0 && (
                  <Link to="/teacher/applicants" className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5 transition-colors hover:text-primary/70">
                    View all <ChevronRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
              
              <Card className="glass border-white/40 dark:border-white/10 overflow-hidden">
                {loading ? (
                  <div className="p-4 space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-xl" />
                    ))}
                  </div>
                ) : recentPending.length === 0 ? (
                  <div className="flex flex-col h-48 py-8 items-center justify-center text-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
                      <CheckCircle className="h-6 w-6 text-emerald-500" />
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">Caught up! No pending applications 🎉</p>
                  </div>
                ) : (
                  <div className="flex flex-col divide-y divide-border/40">
                    {recentPending.map((e) => {
                      const course = myCourses.find((c) => c.id === e.courseId);
                      return (
                        <div key={`${e.studentId}-${e.courseId}`}
                          className="flex items-center justify-between px-6 py-4 hover:bg-secondary/20 transition-colors">
                          <div className="min-w-0 flex-1 pr-4">
                            <p className="text-sm font-semibold text-foreground truncate">{e.studentName}</p>
                            <p className="text-xs font-medium text-muted-foreground truncate mt-1">
                              For <span className="text-foreground/80">{course?.title}</span> &bull; {e.appliedAt}
                            </p>
                          </div>
                          <Button asChild size="sm" variant="secondary" className="shrink-0 active:scale-[0.96] shadow-sm font-medium bg-secondary/80 hover:bg-secondary">
                            <Link to={`/teacher/courses/${e.courseId}`}>Review</Link>
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            </div>
          </div>
        </AnimatedSection>

        {/* My Courses Preview */}
        {!loading && myCourses.length > 0 && (
          <AnimatedSection direction="up" delay={0.3} className="mt-12">
            <div className="flex items-center justify-between mb-5 px-1">
              <h2 className="text-sm font-bold text-foreground/80 uppercase tracking-widest">Your Courses</h2>
              <Link to="/teacher/my-courses" className="text-xs font-semibold text-primary hover:underline flex items-center gap-0.5 transition-colors hover:text-primary/70">
                All courses <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
            
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {myCourses.slice(0, 3).map((c) => {
                const enrs = getCourseEnrollments(c.id);
                const approvedEnrs = enrs.filter((e) => e.status === "approved").length;
                const pct = c.totalSeats > 0 ? ((c.totalSeats - c.seatsRemaining) / c.totalSeats) * 100 : 0;
                
                return (
                  <Link key={c.id} to={`/teacher/courses/${c.id}`} className="block h-full">
                    <Card className="hover:shadow-xl transition-all group glass border-white/40 dark:border-white/10 h-full flex flex-col hover:-translate-y-1 hover:border-primary/30">
                      <CardContent className="p-5 flex flex-col h-full">
                        <Badge variant="secondary" className="text-xs mb-3 w-max bg-secondary/60 rounded-md font-semibold">{c.category}</Badge>
                        <h3 className="text-[15px] font-bold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                          {c.title}
                        </h3>
                        
                        <div className="mt-auto pt-5 space-y-2">
                          <div className="flex justify-between text-xs font-medium text-muted-foreground/80">
                            <span><span className="text-foreground">{approvedEnrs}</span> enrolled</span>
                            <span>{c.seatsRemaining} left</span>
                          </div>
                          <Progress value={pct} className="h-2 rounded-full bg-secondary" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </AnimatedSection>
        )}
      </main>
    </div>
  );
};

export default TeacherDashboard;
