import { useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle, PlayCircle, FileText, Clock, Loader2, ExternalLink } from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.hostname === "youtu.be") {
      return `https://www.youtube.com/embed${u.pathname}`;
    }
    if ((u.hostname === "youtube.com" || u.hostname === "www.youtube.com") && u.pathname === "/watch") {
      const v = u.searchParams.get("v");
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (u.hostname.includes("youtube.com") && u.pathname.startsWith("/embed/")) {
      return url;
    }
    if (u.hostname.includes("youtube.com") && u.pathname.startsWith("/shorts/")) {
      const id = u.pathname.replace("/shorts/", "");
      return `https://www.youtube.com/embed/${id}`;
    }
    return null;
  } catch {
    return null;
  }
}

function getPdfEmbedUrl(url: string): string {
  if (url.startsWith("https://docs.google.com/viewer")) return url;
  const driveMatch = url.match(/\/d\/([^/]+)/);
  if (url.includes("drive.google.com") && driveMatch) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }
  return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
}

function resolveMedia(url: string, type: "video" | "pdf", isStorageFile: boolean) {
  if (isStorageFile) {
    return { kind: type === "video" ? "native-video" : "iframe", src: url } as const;
  }
  if (type === "video") {
    const ytEmbed = getYouTubeEmbedUrl(url);
    if (ytEmbed) return { kind: "youtube", src: ytEmbed } as const;
    return { kind: "native-video", src: url } as const;
  }
  return { kind: "iframe", src: getPdfEmbedUrl(url) } as const;
}

const Classroom = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const { courses, getEnrollmentStatus, toggleLessonComplete } = useCourses();

  const course = courses.find((c) => c.id === courseId);
  const status = user && courseId ? getEnrollmentStatus(user.id, courseId) : null;
  const [activeLesson, setActiveLesson] = useState(0);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loadingUrl, setLoadingUrl] = useState(false);

  const lesson = course?.lessons[activeLesson];

  useEffect(() => {
    setSignedUrl(null);
    if (!lesson) return;

    if (lesson.storagePath) {
      setLoadingUrl(true);
      supabase.storage
        .from("course-files")
        .createSignedUrl(lesson.storagePath, 3600)
        .then(({ data, error }) => {
          setLoadingUrl(false);
          if (!error && data) setSignedUrl(data.signedUrl);
        });
    } else if (lesson.url) {
      setSignedUrl(lesson.url);
    }
  }, [lesson?.id, lesson?.storagePath, lesson?.url]);

  if (!course) {
    return (
      <div className="min-h-screen bg-background relative">
        <Navbar />
        <main className="flex items-center justify-center pt-32">
          <p className="text-muted-foreground font-medium">Course not found.</p>
        </main>
      </div>
    );
  }

  if (status !== "approved") {
    return (
      <div className="min-h-screen bg-background relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[100px]" />
        <Navbar />
        <main className="mx-auto flex max-w-lg flex-col items-center px-6 pt-32 text-center">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex h-20 w-20 items-center justify-center rounded-3xl bg-secondary/80 shadow-inner mb-6"
          >
            {status === "pending" ? (
              <Clock className="h-10 w-10 text-yellow-600" />
            ) : (
              <Lock className="h-10 w-10 text-muted-foreground/60" />
            )}
          </motion.div>
          <motion.h2 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-3xl font-extrabold text-foreground"
          >
            {course.title}
          </motion.h2>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-4 text-lg text-muted-foreground leading-relaxed text-balance"
          >
            {status === "pending"
              ? "Your application is under review. You'll gain access once faculty approves your enrollment."
              : "You need to be enrolled in this course to access the premium classroom material."}
          </motion.p>
        </main>
      </div>
    );
  }

  const renderMedia = () => {
    if (loadingUrl) {
      return (
        <div className="flex h-[60vh] items-center justify-center rounded-2xl border border-white/20 glass">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
        </div>
      );
    }

    if (!signedUrl) {
      return (
        <div className="flex h-[60vh] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border/60 bg-secondary/10 gap-4">
          <div className="p-4 rounded-full bg-secondary">
            <FileText className="h-8 w-8 text-muted-foreground/50" />
          </div>
          <p className="text-base font-medium text-muted-foreground">No content attached to this lesson.</p>
        </div>
      );
    }

    const isStorageFile = !!(lesson?.storagePath);
    const media = resolveMedia(signedUrl, lesson!.type, isStorageFile);

    if (media.kind === "youtube") {
      return (
        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border/50 bg-black shadow-lg">
          <iframe
            src={media.src}
            className="h-full w-full"
            title={lesson!.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    if (media.kind === "native-video") {
      return (
        <div className="aspect-video w-full overflow-hidden rounded-2xl border border-border/50 bg-black shadow-lg">
          <video controls className="h-full w-full" src={media.src}>
            Your browser does not support the video tag.
          </video>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="w-full h-[75vh] rounded-2xl border border-border/50 overflow-hidden bg-secondary/20 shadow-lg">
          <iframe src={media.src} className="w-full h-full" title={lesson!.title} />
        </div>
        <div className="flex items-center justify-end">
          <a
            href={signedUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline transition-all hover:text-primary/70"
          >
            <ExternalLink className="h-4 w-4" /> Open PDF in new tab
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex pt-[64px] h-screen scroll-smooth">
        {/* Sidebar */}
        <aside className="w-80 shrink-0 border-r border-border/60 bg-secondary/20 backdrop-blur-md p-5 overflow-y-auto flex flex-col hide-scrollbar" style={{ height: "calc(100vh - 64px)" }}>
          <div className="mb-6">
            <h1 className="text-lg font-bold text-foreground leading-tight">{course.title}</h1>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-wider text-primary/80">By {course.instructor}</p>
          </div>
          
          <nav className="space-y-1.5 flex-1">
            {course.lessons.map((l, i) => (
              <button
                key={l.id}
                onClick={() => setActiveLesson(i)}
                className={`flex w-full items-center justify-between rounded-xl px-4 py-3.5 text-left text-sm transition-all group ${
                  i === activeLesson
                    ? "bg-primary text-primary-foreground font-semibold shadow-md shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground font-medium"
                }`}
              >
                <div className="flex items-center gap-3 truncate pr-3">
                  {l.completed ? (
                    <CheckCircle className={`h-4.5 w-4.5 shrink-0 transition-colors ${i === activeLesson ? "text-primary-foreground" : "text-emerald-500"}`} />
                  ) : l.type === "video" ? (
                    <PlayCircle className={`h-4.5 w-4.5 shrink-0 ${i === activeLesson ? "" : "opacity-80 group-hover:opacity-100"}`} />
                  ) : (
                    <FileText className={`h-4.5 w-4.5 shrink-0 ${i === activeLesson ? "" : "opacity-80 group-hover:opacity-100"}`} />
                  )}
                  <span className="truncate">{l.title}</span>
                </div>
              </button>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        {lesson && (
          <main className="flex-1 p-6 lg:p-10 overflow-y-auto bg-background/50 relative">
            <div className="absolute top-0 right-0 -z-10 h-[600px] w-[600px] translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/5 blur-[120px]" />
            
            <AnimatePresence mode="wait">
              <motion.div
                key={lesson.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="max-w-4xl mx-auto"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                  <div>
                    <Badge variant="secondary" className="mb-2 bg-secondary/80 uppercase font-bold tracking-wider text-[10px]">
                      {lesson.type}
                    </Badge>
                    <h2 className="text-3xl font-extrabold text-foreground tracking-tight">{lesson.title}</h2>
                  </div>
                  <Button
                    variant={lesson.completed ? "outline" : "default"}
                    size="default"
                    onClick={() => toggleLessonComplete(course.id, lesson.id)}
                    className={`shrink-0 active:scale-[0.97] transition-all font-semibold ${
                      lesson.completed 
                        ? "border-emerald-500/30 text-emerald-600 bg-emerald-50/50 hover:bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10"
                        : "shadow-md shadow-primary/20"
                    }`}
                  >
                    {lesson.completed ? "✓ Completed" : "Mark as Complete"}
                  </Button>
                </div>

                {renderMedia()}
              </motion.div>
            </AnimatePresence>
          </main>
        )}
      </div>
    </div>
  );
};

export default Classroom;
