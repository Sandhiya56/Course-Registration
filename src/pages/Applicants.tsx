import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, Users } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion, AnimatePresence } from "framer-motion";

const Applicants = () => {
  const { user } = useAuth();
  const { getTeacherCourses, getCourseEnrollments, courses } = useCourses();
  const navigate = useNavigate();

  const myCourses = getTeacherCourses(user?.id || "");
  const [selectedCourse, setSelectedCourse] = useState<string>("all");

  const applicants = selectedCourse === "all"
    ? myCourses.flatMap((c) => getCourseEnrollments(c.id).map((e) => ({ ...e, courseTitle: c.title })))
    : getCourseEnrollments(selectedCourse).map((e) => ({
        ...e,
        courseTitle: courses.find((c) => c.id === e.courseId)?.title || "",
      }));

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 left-20 -z-10 h-[500px] w-[500px] rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight">Applicants</h1>
              <p className="mt-1.5 text-base font-medium text-muted-foreground/80">Review and manage student applications.</p>
            </div>
            {myCourses.length > 0 && (
              <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                <SelectTrigger className="w-full sm:w-64 h-11 bg-background/50 focus:ring-primary/30">
                  <SelectValue placeholder="Filter by course" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Courses</SelectItem>
                  {myCourses.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </AnimatedSection>

        {applicants.length === 0 ? (
          <AnimatedSection direction="up" delay={0.1}>
            <div className="flex flex-col items-center justify-center py-20 text-center gap-4 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/10 glass shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-secondary/50 shadow-inner">
                <Users className="h-8 w-8 text-muted-foreground/50" />
              </div>
              <div>
                <p className="text-lg font-bold text-foreground">No applicants found</p>
                <p className="text-sm font-medium text-muted-foreground/80 mt-1">There are no applications matching the current filter.</p>
              </div>
            </div>
          </AnimatedSection>
        ) : (
          <AnimatedSection direction="up" delay={0.1}>
            <div className="rounded-2xl border border-white/40 dark:border-white/10 glass shadow-md overflow-hidden bg-card/50">
              <Table>
                <TableHeader className="bg-secondary/30">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="font-bold text-foreground">Student</TableHead>
                    <TableHead className="font-bold text-foreground">Course</TableHead>
                    <TableHead className="font-bold text-foreground">Applied</TableHead>
                    <TableHead className="font-bold text-foreground">Status</TableHead>
                    <TableHead className="text-right font-bold text-foreground">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {applicants.map((a) => (
                      <motion.tr 
                        key={`${a.studentId}-${a.courseId}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="transition-colors hover:bg-secondary/20"
                      >
                        <TableCell className="font-bold text-foreground">{a.studentName}</TableCell>
                        <TableCell className="font-medium text-muted-foreground/80">{a.courseTitle}</TableCell>
                        <TableCell className="tabular-nums font-semibold text-muted-foreground/80 text-sm">{a.appliedAt}</TableCell>
                        <TableCell>
                          <Badge
                            variant={a.status === "approved" ? "secondary" : "outline"}
                            className={`font-bold uppercase tracking-wider text-[10px] ${
                              a.status === "pending" 
                                ? "border-amber-400 text-amber-700 bg-amber-50/50 dark:bg-amber-900/20" 
                                : a.status === "rejected"
                                ? "border-destructive/40 text-destructive bg-destructive/10"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800"
                            }`}
                          >
                            {a.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="active:scale-[0.97] bg-secondary/80 hover:bg-secondary font-semibold"
                            onClick={() => navigate(`/teacher/student/${a.studentId}`)}
                          >
                            <Eye className="mr-1.5 h-3.5 w-3.5" /> View Profile
                          </Button>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          </AnimatedSection>
        )}
      </main>
    </div>
  );
};

export default Applicants;
