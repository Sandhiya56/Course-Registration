import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { supabase } from "@/lib/supabase";
import { Navbar } from "@/components/Navbar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Plus, FileText, PlayCircle, GripVertical, Upload, File, Video, Loader2 } from "lucide-react";
import { AnimatedSection } from "@/components/AnimatedSection";
import { motion, AnimatePresence } from "framer-motion";
import type { Lesson } from "@/contexts/CourseContext";

interface LessonDraft {
  id: string;
  title: string;
  type: "pdf" | "video";
  url: string;
  storagePath: string;
  fileName?: string;
  uploading?: boolean;
}

const MAX_FILE_SIZE_MB = 50;

const CreateCourse = () => {
  const { user } = useAuth();
  const { addCourse } = useCourses();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [seats, setSeats] = useState("30");
  const [lessons, setLessons] = useState<LessonDraft[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const addLesson = () => {
    setLessons((prev) => [
      ...prev,
      { id: `draft-${Date.now()}`, title: "", type: "video", url: "", storagePath: "", fileName: "" },
    ]);
  };

  const updateLesson = (id: string, field: keyof LessonDraft, value: string) => {
    setLessons((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  const handleFileUpload = async (lessonId: string, file: File) => {
    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      toast({ title: `File too large (max ${MAX_FILE_SIZE_MB}MB)`, variant: "destructive" });
      return;
    }

    const isVideo = file.type.startsWith("video/");
    const isPdf = file.type === "application/pdf";

    if (!isVideo && !isPdf) {
      toast({ title: "Only PDF and video files are supported", variant: "destructive" });
      return;
    }

    setLessons((prev) =>
      prev.map((l) => l.id === lessonId ? { ...l, uploading: true, fileName: file.name } : l)
    );

    const ext = file.name.split(".").pop();
    const storagePath = `${user?.id}/${Date.now()}_${file.name.replace(/\s+/g, "_")}`;

    const { error } = await supabase.storage
      .from("course-files")
      .upload(storagePath, file, { contentType: file.type });

    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setLessons((prev) =>
        prev.map((l) => l.id === lessonId ? { ...l, uploading: false, fileName: "" } : l)
      );
      return;
    }

    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId
          ? {
              ...l,
              type: isPdf ? "pdf" : "video",
              storagePath,
              url: "",
              fileName: file.name,
              uploading: false,
              title: l.title || file.name.replace(/\.[^/.]+$/, ""),
            }
          : l
      )
    );

    toast({ title: `"${file.name}" uploaded successfully` });
  };

  const removeLesson = (id: string) => {
    setLessons((prev) => prev.filter((l) => l.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !category) {
      toast({ title: "Please fill in all required fields", variant: "destructive" });
      return;
    }

    const incompleteLessons = lessons.filter((l) => !l.title || (!l.url && !l.storagePath));
    if (incompleteLessons.length > 0) {
      toast({ title: "Please complete all lesson details or remove empty ones", variant: "destructive" });
      return;
    }

    const uploadingLessons = lessons.filter((l) => l.uploading);
    if (uploadingLessons.length > 0) {
      toast({ title: "Please wait for uploads to finish", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    await addCourse({
      title,
      description,
      category,
      instructor: user?.name || "",
      instructorId: user?.id || "",
      totalSeats: parseInt(seats) || 30,
      seatsRemaining: parseInt(seats) || 30,
      lessons: lessons.map((l) => ({
        id: "",
        title: l.title,
        type: l.type,
        url: l.url,
        storagePath: l.storagePath,
        completed: false,
      })),
    });
    setSubmitting(false);
    toast({ title: "Course created", description: `${title} is now live in the catalog.` });
    navigate("/teacher/my-courses");
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <div className="absolute top-40 left-0 -z-10 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />
      
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 pt-24 pb-16">
        <AnimatedSection direction="down" delay={0}>
          <h1 className="mb-8 text-4xl font-extrabold text-foreground tracking-tight">Create Course</h1>
        </AnimatedSection>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          <AnimatedSection direction="up" delay={0.1}>
            <Card className="glass border-white/40 dark:border-white/10 shadow-lg">
              <CardHeader className="border-b border-border/40 bg-secondary/10 pb-4">
                <CardTitle className="text-xl font-bold">Course Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 pt-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="font-semibold text-foreground/80">Course Title</Label>
                  <Input id="title" placeholder="e.g. Introduction to Algorithms" value={title} onChange={(e) => setTitle(e.target.value)} className="focus-visible:ring-primary/30" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="desc" className="font-semibold text-foreground/80">Description</Label>
                  <Textarea id="desc" rows={4} placeholder="What will students learn?" value={description} onChange={(e) => setDescription(e.target.value)} className="focus-visible:ring-primary/30" />
                </div>
                <div className="grid grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <Label htmlFor="cat" className="font-semibold text-foreground/80">Category</Label>
                    <Input id="cat" placeholder="e.g. Computer Science" value={category} onChange={(e) => setCategory(e.target.value)} className="focus-visible:ring-primary/30" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="seats" className="font-semibold text-foreground/80">Seat Capacity</Label>
                    <Input id="seats" type="number" min="1" value={seats} onChange={(e) => setSeats(e.target.value)} className="focus-visible:ring-primary/30" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection direction="up" delay={0.2}>
            <Card className="glass border-white/40 dark:border-white/10 shadow-lg">
              <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 bg-secondary/10 pb-4">
                <CardTitle className="text-xl font-bold">Curriculum</CardTitle>
                <Button type="button" variant="outline" size="sm" onClick={addLesson} className="active:scale-[0.97] glass font-semibold shadow-sm">
                  <Plus className="h-4 w-4 mr-1.5" /> Add Lesson
                </Button>
              </CardHeader>
              <CardContent className="pt-6">
                {lessons.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-muted-foreground/20 bg-secondary/10 py-12 text-center"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary/50 shadow-inner mb-4">
                      <Upload className="h-6 w-6 text-muted-foreground/60" />
                    </div>
                    <p className="text-sm font-medium text-foreground">No lessons yet.</p>
                    <p className="text-xs text-muted-foreground/80 mt-1">Upload PDFs or videos to build your curriculum.</p>
                    <Button type="button" variant="ghost" size="sm" onClick={addLesson} className="mt-4 active:scale-[0.98] bg-secondary/50">
                      <Plus className="h-4 w-4 mr-1.5" /> Add your first lesson
                    </Button>
                  </motion.div>
                ) : (
                  <div className="space-y-5">
                    <AnimatePresence>
                      {lessons.map((lesson, index) => (
                        <motion.div 
                          key={lesson.id}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="flex items-start gap-4 rounded-xl border border-border/60 bg-secondary/20 p-5 shadow-sm relative overflow-hidden group"
                        >
                          <div className="mt-3 flex items-center text-muted-foreground/60 bg-background/50 p-1.5 rounded-md">
                            <GripVertical className="h-4 w-4" />
                            <span className="ml-1 text-xs font-bold w-4">{index + 1}</span>
                          </div>
                          <div className="flex-1 space-y-4">
                            <Input
                              placeholder="Lesson title"
                              value={lesson.title}
                              onChange={(e) => updateLesson(lesson.id, "title", e.target.value)}
                              className="font-medium bg-background focus-visible:ring-primary/30"
                            />

                            {/* File Upload Area */}
                            <div
                              className="relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-muted-foreground/25 bg-background/50 p-6 transition-colors hover:border-primary/50 hover:bg-primary/5 cursor-pointer shadow-sm"
                              onClick={() => !lesson.uploading && fileInputRefs.current[lesson.id]?.click()}
                              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                              onDrop={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const file = e.dataTransfer.files?.[0];
                                if (file) handleFileUpload(lesson.id, file);
                              }}
                            >
                              <input
                                ref={(el) => { fileInputRefs.current[lesson.id] = el; }}
                                type="file"
                                accept="video/*,application/pdf"
                                className="hidden"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) handleFileUpload(lesson.id, file);
                                  e.target.value = "";
                                }}
                              />

                              {lesson.uploading ? (
                                <div className="flex items-center gap-3 text-sm font-medium text-primary">
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                  Uploading {lesson.fileName}…
                                </div>
                              ) : lesson.storagePath ? (
                                <div className="flex items-center gap-3 text-sm">
                                  <div className={`p-2 rounded-lg ${lesson.type === "pdf" ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
                                    {lesson.type === "pdf" ? <File className="h-5 w-5" /> : <Video className="h-5 w-5" />}
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="font-semibold text-foreground truncate max-w-[280px]">{lesson.fileName}</span>
                                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-500">✓ Uploaded successfully</span>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <div className="bg-secondary p-3 rounded-full mb-3">
                                    <Upload className="h-5 w-5 text-muted-foreground/80" />
                                  </div>
                                  <p className="text-sm font-medium text-foreground">
                                    <span className="text-primary hover:underline">Click to upload</span> or drag &amp; drop
                                  </p>
                                  <p className="text-xs text-muted-foreground/70 mt-1 tracking-wide">PDF or Video (max {MAX_FILE_SIZE_MB}MB)</p>
                                </>
                              )}
                            </div>

                            <div className="flex items-center gap-3 opacity-70">
                              <div className="h-px flex-1 bg-border/80" />
                              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">or paste URL</span>
                              <div className="h-px flex-1 bg-border/80" />
                            </div>
                            <div className="grid grid-cols-[140px_1fr] gap-3">
                              <Select
                                value={lesson.type}
                                onValueChange={(v) => updateLesson(lesson.id, "type", v)}
                              >
                                <SelectTrigger className="bg-background focus:ring-primary/30 font-medium font-sm">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="video">
                                    <span className="flex items-center gap-2 font-medium"><PlayCircle className="h-4 w-4" /> Video</span>
                                  </SelectItem>
                                  <SelectItem value="pdf">
                                    <span className="flex items-center gap-2 font-medium"><FileText className="h-4 w-4" /> PDF</span>
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <Input
                                placeholder={lesson.type === "video" ? "Paste video URL" : "Paste PDF URL"}
                                value={lesson.storagePath ? "" : lesson.url}
                                disabled={!!lesson.storagePath}
                                onChange={(e) => updateLesson(lesson.id, "url", e.target.value)}
                                className="bg-background focus-visible:ring-primary/30"
                              />
                            </div>
                          </div>
                          
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-3 right-3 text-muted-foreground/50 hover:bg-destructive/10 hover:text-destructive opacity-0 group-hover:opacity-100 transition-all rounded-full"
                            onClick={() => removeLesson(lesson.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </CardContent>
            </Card>
          </AnimatedSection>

          <AnimatedSection direction="up" delay={0.3}>
            <Button type="submit" className="w-full h-12 text-base font-bold shadow-xl shadow-primary/20 active:scale-[0.98] transition-all rounded-xl" disabled={submitting}>
              {submitting ? <><Loader2 className="h-5 w-5 animate-spin mr-2" />Creating Course…</> : "Create Course"}
            </Button>
          </AnimatedSection>
        </form>
      </main>
    </div>
  );
};

export default CreateCourse;
