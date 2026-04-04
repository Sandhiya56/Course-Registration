import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Users, BookOpen, Plus, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";

function CourseSkeleton() {
  return (
    <Card className="glass border-white/40 dark:border-white/10">
      <CardContent className="p-6 space-y-4">
        <div className="flex justify-between">
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <div className="pt-4 flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-6 w-6 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 15 },
  visible: { opacity: 1, scale: 1, y: 0 }
};

const MyCourses = () => {
  const { user } = useAuth();
  const { getTeacherCourses, getCourseEnrollments, loading } = useCourses();
  const myCourses = getTeacherCourses(user?.id || "");

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 right-20 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <div className="mb-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-4xl font-extrabold text-foreground tracking-tight">My Courses</h1>
              <p className="mt-2 text-lg text-muted-foreground/80 font-medium">Courses you've created and are managing.</p>
            </div>
            <Button asChild className="active:scale-[0.97] shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90 rounded-xl h-12 px-6 font-bold">
              <Link to="/teacher/create-course"><Plus className="mr-2 h-5 w-5" /> New Course</Link>
            </Button>
          </div>
        </AnimatedSection>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(4)].map((_, i) => <CourseSkeleton key={i} />)}
          </div>
        ) : myCourses.length === 0 ? (
          <AnimatedSection direction="up" delay={0.1}>
            <div className="flex flex-col items-center py-20 text-center gap-5 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/10 shadow-sm glass">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 shadow-inner">
                <BookOpen className="h-10 w-10 text-primary" />
              </div>
              <div>
                <p className="text-xl font-bold text-foreground">No courses yet</p>
                <p className="mt-1.5 text-base text-muted-foreground/80">Create your first course to start teaching.</p>
              </div>
              <Button asChild className="mt-4 active:scale-[0.97] shadow-md shadow-primary/20 h-11 px-6 font-bold rounded-xl">
                <Link to="/teacher/create-course"><Plus className="mr-2 h-4 w-4" /> Create Course</Link>
              </Button>
            </div>
          </AnimatedSection>
        ) : (
          <motion.div variants={containerVariants} initial="hidden" animate="visible" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myCourses.map((course) => {
              const enrollments = getCourseEnrollments(course.id);
              const approved = enrollments.filter((e) => e.status === "approved").length;
              const pending = enrollments.filter((e) => e.status === "pending").length;
              const seatsUsed = course.totalSeats - course.seatsRemaining;
              const fillPct = course.totalSeats > 0 ? (seatsUsed / course.totalSeats) * 100 : 0;

              return (
                <motion.div variants={itemVariants} key={course.id} className="h-full">
                  <Link to={`/teacher/courses/${course.id}`} className="block h-full outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 rounded-2xl">
                    <Card className="group h-full transition-all hover:shadow-xl hover:border-primary/40 focus-visible:shadow-xl cursor-pointer glass border-white/40 dark:border-white/10 hover:-translate-y-1.5 duration-300">
                      <CardContent className="p-6 flex flex-col h-full bg-gradient-to-b from-transparent to-secondary/5">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <Badge variant="secondary" className="text-[10px] font-bold uppercase tracking-wide shrink-0 bg-secondary/80">{course.category}</Badge>
                          {pending > 0 && (
                            <Badge variant="outline" className="border-amber-400 text-amber-700 bg-amber-50/50 dark:bg-amber-900/20 text-[10px] font-bold shrink-0">
                              {pending} pending
                            </Badge>
                          )}
                        </div>
                        
                        <h3 className="text-lg font-extrabold text-foreground leading-snug group-hover:text-primary transition-colors line-clamp-2">
                          {course.title}
                        </h3>
                        <p className="mt-2.5 flex-1 text-sm font-medium text-muted-foreground/80 line-clamp-2 leading-relaxed">{course.description}</p>

                        <div className="mt-6 space-y-4 pt-1 border-t border-border/40">
                          {/* Seat fill bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs font-bold text-muted-foreground/80">
                              <span>{seatsUsed} / {course.totalSeats} seats</span>
                              <span className={fillPct >= 100 ? "text-destructive" : ""}>{Math.round(fillPct)}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-secondary overflow-hidden shadow-inner">
                              <div
                                className={`h-full rounded-full transition-all ${fillPct >= 100 ? "bg-destructive" : "bg-primary"}`}
                                style={{ width: `${Math.min(fillPct, 100)}%` }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <div className="flex gap-4 text-[13px] font-bold text-muted-foreground/80">
                              <span className="flex items-center gap-1.5">
                                <Users className="h-4 w-4" /> {approved}
                              </span>
                              <span className="flex items-center gap-1.5">
                                <BookOpen className="h-4 w-4" /> {course.lessons.length}
                              </span>
                            </div>
                            <div className="p-1.5 rounded-full bg-secondary/50 text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-110 group-focus-visible:bg-primary group-focus-visible:text-primary-foreground transition-all">
                              <ArrowRight className="h-4 w-4" />
                            </div>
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
      </main>
    </div>
  );
};

export default MyCourses;
