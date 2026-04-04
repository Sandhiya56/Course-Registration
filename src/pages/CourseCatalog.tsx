import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Users, AlertTriangle, BookOpenCheck, GraduationCap, CheckCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion, AnimatePresence } from "framer-motion";

const CATEGORIES = ["All", "Computer Science", "Mathematics", "Physics", "Literature", "Business", "Engineering"];

function CardSkeleton() {
  return (
    <Card className="glass">
      <CardContent className="p-6 space-y-4">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-6 w-4/5" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="flex justify-between pt-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-9 w-20 rounded-md" />
        </div>
      </CardContent>
    </Card>
  );
}

const CourseCatalog = () => {
  const { user } = useAuth();
  const { courses, applyToCourse, getEnrollmentStatus, loading } = useCourses();
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const filtered = courses.filter((c) => {
    const matchSearch =
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.instructor.toLowerCase().includes(search.toLowerCase()) ||
      c.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || c.category === activeCategory;
    return matchSearch && matchCat;
  });

  const dynamicCategories = ["All", ...Array.from(new Set(courses.map((c) => c.category))).sort()];

  const handleApply = async (courseId: string) => {
    if (!user) return;
    setApplyingId(courseId);
    await applyToCourse(user.id, user.name, courseId);
    setApplyingId(null);
    toast({
      title: "Application submitted ✓",
      description: "You'll be notified once faculty reviews your request.",
    });
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-20 right-0 -z-10 h-[600px] w-[600px] translate-x-1/2 -translate-y-1/4 rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-5xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <div className="mb-8">
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Course Catalog</h1>
            <p className="mt-2 text-lg text-muted-foreground">Browse and apply for available courses.</p>
          </div>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.1}>
          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by title, instructor, or category…"
              className="pl-12 h-14 text-base rounded-2xl glass shadow-sm transition-all focus-visible:ring-primary/30 focus-visible:ring-4 border-white/40 dark:border-white/10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category pills */}
          <div className="mb-8 flex flex-wrap gap-2.5">
            {dynamicCategories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-all active:scale-95 ${
                  activeCategory === cat
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-105"
                    : "bg-secondary/70 text-muted-foreground hover:bg-secondary hover:text-foreground border border-transparent hover:border-border/50"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Count */}
          {!loading && (
            <p className="mb-6 text-sm font-medium text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? "course" : "courses"} found
            </p>
          )}
        </AnimatedSection>

        {/* Grid */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center py-24 text-center gap-5 rounded-2xl border-2 border-dashed border-border/60 bg-secondary/10"
          >
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary shadow-inner">
              <GraduationCap className="h-10 w-10 text-muted-foreground/60" />
            </div>
            <div>
              <p className="text-xl font-bold text-foreground">No courses found</p>
              <p className="mt-2 text-md text-muted-foreground max-w-sm">
                {search ? `No results for "${search}". Try a different search.` : "No courses in this category yet."}
              </p>
            </div>
            {search && (
              <Button size="default" variant="outline" onClick={() => setSearch("")} className="mt-2 glass">
                Clear search
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div layout className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {filtered.map((course) => {
                const status = user ? getEnrollmentStatus(user.id, course.id) : null;
                const isTeacher = user?.role === "teacher";
                const seatsLow = course.seatsRemaining > 0 && course.seatsRemaining <= 5;
                const seatsFull = course.seatsRemaining === 0;

                return (
                  <motion.div
                    key={course.id}
                    layout // Animate sorting/filtering
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.25 }}
                  >
                    <Card className="group h-full flex flex-col transition-all hover:shadow-xl hover:-translate-y-1 hover:border-primary/40 glass border-white/40 dark:border-white/10">
                      <CardContent className="flex flex-1 flex-col p-6">
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <Badge variant="secondary" className="text-xs bg-secondary/60 font-semibold rounded-md">
                            {course.category}
                          </Badge>
                          {seatsFull ? (
                            <Badge variant="destructive" className="text-xs rounded-md shadow-sm">Full</Badge>
                          ) : seatsLow ? (
                            <Badge variant="outline" className="text-xs border-orange-400 text-orange-600 bg-orange-50 rounded-md">
                              {course.seatsRemaining} left
                            </Badge>
                          ) : null}
                        </div>
                        <h3 className="font-bold text-lg text-foreground leading-snug group-hover:text-primary transition-colors">
                          {course.title}
                        </h3>
                        <p className="mt-3 flex-1 text-sm text-muted-foreground leading-relaxed line-clamp-3">
                          {course.description}
                        </p>
                        <p className="mt-4 text-xs font-semibold text-muted-foreground bg-secondary/30 w-max px-2 py-1 rounded-md">
                          By {course.instructor}
                        </p>

                        <div className="mt-5 pt-4 border-t border-border/50 flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                            {seatsFull ? (
                              <AlertTriangle className="h-4 w-4 text-destructive" />
                            ) : (
                              <Users className="h-4 w-4 text-muted-foreground" />
                            )}
                            {course.seatsRemaining}/{course.totalSeats}
                          </span>

                          {isTeacher ? (
                            <Badge variant="secondary" className="text-xs">
                              <BookOpenCheck className="h-3 w-3 mr-1" /> View only
                            </Badge>
                          ) : status === "approved" ? (
                            <Badge variant="secondary" className="text-xs bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-0 rounded-md py-1 px-2.5">
                              <CheckCircle className="mr-1.5 h-3.5 w-3.5" /> Enrolled
                            </Badge>
                          ) : status === "pending" ? (
                            <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-600 bg-yellow-50 rounded-md py-1 px-2.5">
                              <Clock className="mr-1.5 h-3.5 w-3.5" /> Pending
                            </Badge>
                          ) : (
                            <Button
                              size="sm"
                              disabled={seatsFull || applyingId === course.id}
                              onClick={() => handleApply(course.id)}
                              className="active:scale-[0.96] transition-all hover:shadow-md hover:shadow-primary/20 rounded-lg"
                            >
                              {applyingId === course.id ? "Applying…" : seatsFull ? "Full" : "Apply to join"}
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </main>
    </div>
  );
};

export default CourseCatalog;
