import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { BookOpen, Clock, CheckCircle, ArrowRight, PlayCircle, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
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

function CourseSkeleton() {
  return (
    <Card className="glass">
      <CardContent className="p-6 space-y-3">
        <div className="flex justify-between items-start">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-2 w-full rounded-full" />
        <Skeleton className="h-3 w-20" />
      </CardContent>
    </Card>
  );
}

const Dashboard = () => {
  const { user } = useAuth();
  const { getStudentEnrollments, loading } = useCourses();
  const enrollments = getStudentEnrollments(user?.id || "");

  const approved = enrollments.filter((e) => e.status === "approved");
  const pending = enrollments.filter((e) => e.status === "pending");

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Decorative blurred backgrounds */}
      <div className="absolute top-0 right-0 -z-10 h-[500px] w-[500px] translate-x-1/3 -translate-y-1/3 rounded-full bg-primary/5 blur-[100px]" />
      
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <AnimatedSection direction="up" delay={0}>
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">
              Welcome back, {user?.name?.split(" ")[0]} 👋
            </h1>
            <p className="mt-2 text-lg text-muted-foreground">Track your courses and continue learning.</p>
          </div>
        </AnimatedSection>

        {!loading && (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3"
          >
            <motion.div variants={itemVariants}>
              <Card className="glass border-white/40 dark:border-white/10 hover:shadow-lg transition-all hover:-translate-y-0.5">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10 shadow-inner">
                    <CheckCircle className="h-6 w-6 text-emerald-600 dark:text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums text-foreground">{approved.length}</p>
                    <p className="text-sm font-medium text-muted-foreground">Active Courses</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div variants={itemVariants}>
              <Card className="glass border-white/40 dark:border-white/10 hover:shadow-lg transition-all hover:-translate-y-0.5">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/10 shadow-inner">
                    <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-500" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums text-foreground">{pending.length}</p>
                    <p className="text-sm font-medium text-muted-foreground">Pending</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div variants={itemVariants} className="hidden sm:block">
              <Card className="glass border-white/40 dark:border-white/10 hover:shadow-lg transition-all hover:-translate-y-0.5">
                <CardContent className="flex items-center gap-4 p-5">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-inner">
                    <PlayCircle className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold tabular-nums text-foreground">
                      {approved.reduce((sum, e) => sum + e.course.lessons.filter((l) => l.completed).length, 0)}
                    </p>
                    <p className="text-sm font-medium text-muted-foreground">Lessons Done</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        )}

        <AnimatedSection direction="up" delay={0.2}>
          <div className="mb-6 flex gap-3">
            <Button asChild size="default" className="active:scale-[0.97] transition-all hover:shadow-md hover:shadow-primary/20">
              <Link to="/courses">Browse Catalog <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button asChild size="default" variant="outline" className="active:scale-[0.97] transition-all glass hover:bg-white/80">
              <Link to="/profile">Edit Profile</Link>
            </Button>
          </div>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.3}>
          <Tabs defaultValue="active" className="w-full">
            <TabsList className="mb-6 h-12 bg-secondary/50 p-1">
              <TabsTrigger value="active" className="rounded-lg px-6 data-[state=active]:shadow-sm">
                Enrolled ({loading ? "…" : approved.length})
              </TabsTrigger>
              <TabsTrigger value="pending" className="rounded-lg px-6 data-[state=active]:shadow-sm">
                Applied ({loading ? "…" : pending.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  {[...Array(4)].map((_, i) => <CourseSkeleton key={i} />)}
                </div>
              ) : approved.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-24 text-center gap-5 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/20"
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 shadow-inner">
                    <GraduationCap className="h-10 w-10 text-primary" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-foreground">No active courses yet</p>
                    <p className="mt-2 text-md text-muted-foreground max-w-sm">
                      Browse the course catalog and apply to courses you're interested in.
                    </p>
                  </div>
                  <Button asChild className="mt-4 active:scale-[0.97]">
                    <Link to="/courses">Browse Catalog</Link>
                  </Button>
                </motion.div>
              ) : (
                <motion.div 
                  variants={containerVariants} 
                  initial="hidden" 
                  animate="visible" 
                  className="grid gap-5 sm:grid-cols-2"
                >
                  {approved.map((e) => {
                    const done = e.course.lessons.filter((l) => l.completed).length;
                    const total = e.course.lessons.length;
                    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
                    return (
                      <motion.div key={e.courseId} variants={itemVariants}>
                        <Link to={`/classroom/${e.courseId}`} className="block h-full">
                          <Card className="group h-full glass border-white/40 dark:border-white/10 transition-all hover:shadow-xl hover:-translate-y-1 hover:border-primary/40 cursor-pointer flex flex-col">
                            <CardContent className="p-6 flex flex-1 flex-col">
                              <div className="flex items-start justify-between gap-3 mb-2">
                                <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors leading-snug">
                                  {e.course.title}
                                </h3>
                                <Badge variant="secondary" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/20 text-xs shrink-0 rounded-md">
                                  <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Active
                                </Badge>
                              </div>
                              <p className="text-sm font-medium text-muted-foreground mb-4">{e.course.instructor}</p>

                              <div className="mt-auto space-y-2.5">
                                {total > 0 && (
                                  <>
                                    <div className="flex justify-between text-sm font-medium">
                                      <span className="text-muted-foreground">{done} of {total} lessons</span>
                                      <span className="text-foreground">{pct}%</span>
                                    </div>
                                    <Progress value={pct} className="h-2.5 rounded-full" />
                                  </>
                                )}
                                <div className="pt-3 flex items-center gap-1.5 text-sm text-primary font-semibold">
                                  <PlayCircle className="h-4 w-4" />
                                  {done === 0 ? "Start learning" : done === total ? "Review course" : "Continue learning"}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </Link>
                      </motion.div>
                    );
                  })}
                </motion.div>
              )}
            </TabsContent>

            <TabsContent value="pending">
              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2">
                  {[...Array(2)].map((_, i) => <CourseSkeleton key={i} />)}
                </div>
              ) : pending.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center py-20 text-center gap-4 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/20"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary shadow-inner">
                    <Clock className="h-8 w-8 text-muted-foreground/50" />
                  </div>
                  <p className="text-lg font-medium text-muted-foreground">No pending applications.</p>
                  <Button asChild size="default" variant="outline" className="mt-2 active:scale-[0.97] glass">
                    <Link to="/courses">Find a Course</Link>
                  </Button>
                </motion.div>
              ) : (
                <motion.div 
                  variants={containerVariants} 
                  initial="hidden" 
                  animate="visible" 
                  className="grid gap-5 sm:grid-cols-2"
                >
                  {pending.map((e) => (
                    <motion.div key={e.courseId} variants={itemVariants}>
                      <Card className="glass border-white/40 dark:border-white/10 h-full flex flex-col">
                        <CardContent className="p-6 flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-lg text-foreground">{e.course.title}</h3>
                              <p className="mt-1 text-sm font-medium text-muted-foreground">{e.course.instructor}</p>
                            </div>
                            <Badge variant="outline" className="shrink-0 border-yellow-400 text-yellow-600 bg-yellow-50 rounded-md px-2 py-1">
                              <Clock className="mr-1.5 h-3 w-3" /> Pending
                            </Badge>
                          </div>
                          <div className="mt-auto pt-5">
                            <p className="text-sm font-medium text-muted-foreground/80 bg-secondary/40 p-3 rounded-lg">
                              Applied: <span className="text-foreground">{e.appliedAt}</span><br/>
                              Faculty will review your application soon.
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </TabsContent>
          </Tabs>
        </AnimatedSection>
      </main>
    </div>
  );
};

export default Dashboard;
