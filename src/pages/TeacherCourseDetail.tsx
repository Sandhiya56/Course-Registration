import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion } from "framer-motion";
import {
  ArrowLeft, BookOpen, Users, CheckCircle2, Circle,
  Clock, Loader2, AlertCircle, ChevronRight,
} from "lucide-react";
import type { Lesson } from "@/contexts/CourseContext";

interface StudentRow {
  studentId: string;
  studentName: string;
  appliedAt: string;
  progress: Record<string, boolean>;
  loading: boolean;
}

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

const TeacherCourseDetail = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courses, getCourseEnrollments, updateEnrollmentStatus, getStudentProgressForCourse } = useCourses();
  const { toast } = useToast();

  const course = courses.find((c) => c.id === courseId);
  const allEnrollments = getCourseEnrollments(courseId ?? "");
  const approved = allEnrollments.filter((e) => e.status === "approved");
  const pending = allEnrollments.filter((e) => e.status === "pending");

  const [studentRows, setStudentRows] = useState<StudentRow[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId || !course) return;

    const initial: StudentRow[] = approved.map((e) => ({
      studentId: e.studentId,
      studentName: e.studentName,
      appliedAt: e.appliedAt,
      progress: {},
      loading: true,
    }));
    setStudentRows(initial);

    approved.forEach(async (e) => {
      const progress = await getStudentProgressForCourse(e.studentId, courseId);
      setStudentRows((prev) =>
        prev.map((r) =>
          r.studentId === e.studentId ? { ...r, progress, loading: false } : r
        )
      );
    });
  }, [courseId, approved.length, course?.lessons.length]);

  const handleApprove = async (studentId: string, courseId: string) => {
    setUpdatingId(studentId);
    await updateEnrollmentStatus(studentId, courseId, "approved");
    setUpdatingId(null);
    toast({ title: "Student approved", description: "They now have access to the classroom." });
  };

  const handleReject = async (studentId: string, courseId: string) => {
    setUpdatingId(studentId);
    await updateEnrollmentStatus(studentId, courseId, "rejected");
    setUpdatingId(null);
    toast({ title: "Application rejected" });
  };

  if (!course) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="flex flex-col items-center justify-center pt-32 gap-4">
          <AlertCircle className="h-10 w-10 text-muted-foreground/40" />
          <p className="text-muted-foreground font-medium">Course not found.</p>
          <Button variant="outline" className="glass hover:bg-white/80" onClick={() => navigate(-1)}>Go Back</Button>
        </main>
      </div>
    );
  }

  const lessons: Lesson[] = course.lessons;

  const getCompletedCount = (progress: Record<string, boolean>) =>
    lessons.filter((l) => progress[l.id]).length;

  const getPercent = (progress: Record<string, boolean>) =>
    lessons.length === 0 ? 0 : Math.round((getCompletedCount(progress) / lessons.length) * 100);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 right-0 -z-10 h-[500px] w-[500px] translate-x-1/3 -translate-y-1/4 rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <div className="mb-6 flex items-center gap-2 text-sm font-semibold text-muted-foreground/80 tracking-wide">
            <Button variant="ghost" size="sm" className="px-2 h-7 rounded-md hover:bg-secondary/80 hover:text-foreground transition-colors" onClick={() => navigate("/teacher/my-courses")}>
              <ArrowLeft className="h-3.5 w-3.5 mr-1.5" /> My Courses
            </Button>
            <ChevronRight className="h-3.5 w-3.5 opacity-50" />
            <span className="text-foreground truncate pl-1">{course.title}</span>
          </div>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.1}>
          <div className="mb-8 rounded-2xl border border-white/40 dark:border-white/10 bg-card glass p-8 shadow-sm">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <Badge variant="secondary" className="mb-3 bg-secondary/80 tracking-wider text-[10px] uppercase font-bold text-foreground/80">{course.category}</Badge>
                <h1 className="text-3xl font-extrabold text-foreground tracking-tight">{course.title}</h1>
                <p className="mt-3 text-base text-muted-foreground max-w-xl leading-relaxed">{course.description}</p>
              </div>
              <div className="flex shrink-0 gap-6 text-center bg-secondary/20 p-4 rounded-xl border border-border/40 shadow-inner">
                <div>
                  <p className="text-3xl font-extrabold tabular-nums text-foreground">{approved.length}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1 text-[10px]">Enrolled</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold tabular-nums text-amber-600 dark:text-amber-500">{pending.length}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1 text-[10px]">Pending</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold tabular-nums text-foreground">{lessons.length}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1 text-[10px]">Lessons</p>
                </div>
                <div>
                  <p className="text-3xl font-extrabold tabular-nums text-foreground">{course.seatsRemaining} / {course.totalSeats}</p>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mt-1 text-[10px]">Seats Left</p>
                </div>
              </div>
            </div>
          </div>
        </AnimatedSection>

        {pending.length > 0 && (
          <AnimatedSection direction="up" delay={0.2}>
            <Card className="mb-8 border-yellow-200 dark:border-yellow-900 bg-yellow-50/30 dark:bg-yellow-900/10 shadow-md">
              <CardHeader className="pb-4 border-b border-yellow-200/50 dark:border-yellow-900/50 bg-yellow-100/30 dark:bg-yellow-900/20">
                <CardTitle className="flex items-center gap-2 text-lg font-bold text-yellow-800 dark:text-yellow-600">
                  <Clock className="h-5 w-5" />
                  Pending Applications
                  <Badge variant="outline" className="border-yellow-400 text-yellow-700 bg-yellow-100/50 ml-2 rounded-md">{pending.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-3">
                  {pending.map((e) => (
                    <motion.div variants={itemVariants} key={e.studentId} className="flex items-center justify-between rounded-xl border border-yellow-200/40 bg-white/60 dark:bg-black/20 px-5 py-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-10 w-10 shadow-sm border border-border/20">
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                            {e.studentName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <Link to={`/teacher/student/${e.studentId}`} className="text-base font-bold text-foreground hover:text-primary hover:underline decoration-primary/30 underline-offset-4 transition-all">
                            {e.studentName}
                          </Link>
                          <p className="text-xs font-medium text-muted-foreground mt-0.5">Applied {e.appliedAt}</p>
                        </div>
                      </div>
                      <div className="flex gap-2.5">
                        {updatingId === e.studentId ? (
                          <div className="flex items-center justify-center p-2"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
                        ) : (
                          <>
                            <Button size="sm" onClick={() => handleApprove(e.studentId, courseId!)} className="active:scale-[0.96] shadow-md shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg">
                              <CheckCircle2 className="h-4 w-4 mr-1.5" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="text-destructive border-destructive/30 hover:bg-destructive/10 active:scale-[0.96] rounded-lg"
                              onClick={() => handleReject(e.studentId, courseId!)}>
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        <AnimatedSection direction="up" delay={0.3}>
          <Card className="glass border-white/40 dark:border-white/10 shadow-lg overflow-hidden">
            <CardHeader className="pb-4 border-b border-border/40 bg-secondary/20">
              <CardTitle className="flex items-center gap-2 text-lg font-bold">
                <Users className="h-5 w-5 text-primary" />
                Enrolled Students
                <Badge variant="secondary" className="ml-2 bg-primary/10 text-primary rounded-md">{approved.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {approved.length === 0 ? (
                <div className="flex flex-col items-center py-16 text-center gap-4">
                  <div className="p-4 rounded-2xl bg-secondary/50 shadow-inner">
                    <BookOpen className="h-10 w-10 text-muted-foreground/60" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-foreground">No students enrolled yet.</p>
                    <p className="text-sm text-muted-foreground mt-1">Approve pending applications above to give access.</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  {lessons.length > 0 && (
                    <div className="mb-3 hidden md:grid md:gap-3 px-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground/70"
                      style={{ gridTemplateColumns: `240px 100px 1fr` }}>
                      <span className="pl-1">Student</span>
                      <span>Progress</span>
                      <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${Math.min(lessons.length, 12)}, 1fr)` }}>
                        {lessons.slice(0, 12).map((l, i) => (
                          <span key={l.id} className="text-center truncate" title={l.title}>L{i + 1}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-2.5">
                    {studentRows.map((row) => (
                      <motion.div variants={itemVariants} key={row.studentId}
                        className="rounded-xl border border-border/40 bg-card p-4 hover:shadow-md transition-shadow hover:border-primary/20">
                        <div className="flex flex-col gap-4 md:grid md:items-center md:gap-3"
                          style={{ gridTemplateColumns: lessons.length > 0 ? `240px 100px 1fr` : `240px 100px` }}>
                          <div className="flex items-center gap-3 min-w-0">
                            <Avatar className="h-9 w-9 shrink-0 border border-border/40 shadow-sm">
                              <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                                {row.studentName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            <Link to={`/teacher/student/${row.studentId}`}
                              className="text-sm font-bold text-foreground hover:text-primary hover:underline truncate decoration-primary/30 underline-offset-2 transition-all">
                              {row.studentName}
                            </Link>
                          </div>

                          {row.loading ? (
                            <div className="flex items-center h-8">
                              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                            </div>
                          ) : (
                            <div className="flex flex-col gap-1.5 items-start">
                              <Badge variant="secondary" className="px-1.5 py-0 rounded bg-secondary/80 text-[10px] tabular-nums font-bold">
                                {getPercent(row.progress)}%
                              </Badge>
                              <Progress value={getPercent(row.progress)} className="h-2 w-full max-w-[80px]" />
                            </div>
                          )}

                          {lessons.length > 0 && !row.loading && (
                            <div className="flex flex-wrap gap-2 pt-1 md:pt-0">
                              {lessons.map((l) => (
                                <span
                                  key={l.id}
                                  title={`${l.title}: ${row.progress[l.id] ? "Completed" : "Not started"}`}
                                  className={`inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[10px] font-bold shadow-sm transition-colors
                                    ${row.progress[l.id]
                                      ? "bg-emerald-500 text-white"
                                      : "bg-secondary text-muted-foreground/50 border border-border/60"}`}
                                >
                                  {row.progress[l.id] ? "✓" : ""}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )}
            </CardContent>
          </Card>
        </AnimatedSection>

        {lessons.length > 0 && (
          <AnimatedSection direction="up" delay={0.4}>
            <Card className="mt-8 glass border-white/40 dark:border-white/10 shadow-lg">
              <CardHeader className="pb-4 border-b border-border/40 bg-secondary/20">
                <CardTitle className="flex items-center gap-2 text-lg font-bold">
                  <BookOpen className="h-5 w-5 text-primary" />
                  Curriculum ({lessons.length} lessons)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="space-y-2 border border-border/30 rounded-xl overflow-hidden divide-y divide-border/30">
                  {lessons.map((l, i) => (
                    <div key={l.id} className="flex items-center gap-4 bg-card px-5 py-3.5 hover:bg-secondary/30 transition-colors text-sm font-medium">
                      <span className="w-6 shrink-0 text-xs font-bold text-muted-foreground/60">{i + 1}</span>
                      <Badge variant="secondary" className="text-[10px] shrink-0 capitalize rounded-md bg-secondary/80 font-bold">{l.type}</Badge>
                      <span className="text-foreground">{l.title}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}
      </main>
    </div>
  );
};

export default TeacherCourseDetail;
