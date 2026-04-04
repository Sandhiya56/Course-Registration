import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import type { User } from "@/contexts/AuthContext";

export interface Lesson {
  id: string;
  title: string;
  type: "pdf" | "video";
  url: string;
  storagePath: string;
  completed: boolean;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorId: string;
  totalSeats: number;
  seatsRemaining: number;
  category: string;
  lessons: Lesson[];
}

export type EnrollmentStatus = "pending" | "approved" | "rejected";

export interface Enrollment {
  studentId: string;
  studentName: string;
  courseId: string;
  status: EnrollmentStatus;
  appliedAt: string;
}

interface CourseContextType {
  courses: Course[];
  enrollments: Enrollment[];
  loading: boolean;
  applyToCourse: (studentId: string, studentName: string, courseId: string) => Promise<void>;
  updateEnrollmentStatus: (studentId: string, courseId: string, status: EnrollmentStatus) => Promise<void>;
  getStudentEnrollments: (studentId: string) => (Enrollment & { course: Course })[];
  getEnrollmentStatus: (studentId: string, courseId: string) => EnrollmentStatus | null;
  getCourseEnrollments: (courseId: string) => Enrollment[];
  getTeacherCourses: (teacherId: string) => Course[];
  addCourse: (course: Omit<Course, "id">) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonId: string) => Promise<void>;
  getStudentProfile: (studentId: string) => Promise<User | null>;
  getStudentEnrollmentsForTeacher: (studentId: string, teacherId: string) => Enrollment[];
  getStudentProgressForCourse: (studentId: string, courseId: string) => Promise<Record<string, boolean>>;
  refreshCourses: () => Promise<void>;
}

const CourseContext = createContext<CourseContextType | undefined>(undefined);

// ── Fetch courses ────────────────────────────────────────────────────────────
async function fetchCoursesFromDB(): Promise<Course[]> {
  const { data, error } = await supabase
    .from("courses")
    .select("id, title, description, instructor_id, instructor_name, category, total_seats, seats_remaining")
    .order("created_at", { ascending: false });

  if (error) { console.error("fetchCourses:", error.message); return []; }
  if (!data) return [];

  // Fetch all lessons in a single query
  const courseIds = data.map((c: any) => c.id);
  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, course_id, title, type, url, storage_path, order_index")
    .in("course_id", courseIds)
    .order("order_index", { ascending: true });

  if (lessonsError) console.error("fetchLessons:", lessonsError.message);

  const lessonsByCourse: Record<string, any[]> = {};
  (lessons ?? []).forEach((l: any) => {
    if (!lessonsByCourse[l.course_id]) lessonsByCourse[l.course_id] = [];
    lessonsByCourse[l.course_id].push(l);
  });

  return data.map((c: any) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    instructor: c.instructor_name,
    instructorId: c.instructor_id,
    totalSeats: c.total_seats,
    seatsRemaining: c.seats_remaining,
    category: c.category,
    lessons: (lessonsByCourse[c.id] ?? []).map((l: any) => ({
      id: l.id,
      title: l.title,
      type: l.type as "pdf" | "video",
      url: l.url ?? "",
      storagePath: l.storage_path ?? "",
      completed: false,
    })),
  }));
}

// ── Fetch enrollments ─────────────────────────────────────────────────────────
async function fetchEnrollmentsFromDB(): Promise<Enrollment[]> {
  // Simple query — no complex foreign-key join that could throw
  const { data: enrollData, error: enrollError } = await supabase
    .from("enrollments")
    .select("student_id, course_id, status, applied_at");

  if (enrollError) { console.error("fetchEnrollments:", enrollError.message); return []; }
  if (!enrollData || enrollData.length === 0) return [];

  // Fetch student names separately to avoid foreign-key join syntax issues
  const studentIds = [...new Set((enrollData as any[]).map((e: any) => e.student_id))];
  const { data: profilesData } = await supabase
    .from("profiles")
    .select("id, name")
    .in("id", studentIds);

  const nameById: Record<string, string> = {};
  (profilesData ?? []).forEach((p: any) => { nameById[p.id] = p.name; });

  return (enrollData as any[]).map((e: any) => ({
    studentId: e.student_id,
    studentName: nameById[e.student_id] ?? "Unknown",
    courseId: e.course_id,
    status: e.status as EnrollmentStatus,
    appliedAt: e.applied_at ? new Date(e.applied_at).toISOString().slice(0, 10) : "",
  }));
}

// ── Fetch progress ────────────────────────────────────────────────────────────
async function fetchProgressFromDB(userId: string): Promise<Record<string, boolean>> {
  const { data, error } = await supabase
    .from("lesson_progress")
    .select("lesson_id, completed")
    .eq("student_id", userId);

  if (error) { console.error("fetchProgress:", error.message); return {}; }
  const map: Record<string, boolean> = {};
  (data ?? []).forEach((p: any) => { map[p.lesson_id] = p.completed; });
  return map;
}

// ─────────────────────────────────────────────────────────────────────────────

export const CourseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading: authLoading } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  // Master load function — always calls setLoading(false) in finally
  const loadAll = useCallback(async (userId?: string, role?: string) => {
    setLoading(true);
    try {
      const newCourses = await fetchCoursesFromDB();
      setCourses(newCourses);

      if (userId) {
        const [newEnrollments, newProgress] = await Promise.all([
          fetchEnrollmentsFromDB(),
          role === "student" ? fetchProgressFromDB(userId) : Promise.resolve({} as Record<string, boolean>),
        ]);
        setEnrollments(newEnrollments);
        setProgressMap(newProgress);
      } else {
        setEnrollments([]);
        setProgressMap({});
      }
    } catch (err) {
      console.error("CourseContext loadAll error:", err);
    } finally {
      // ALWAYS resolves loading — even if queries throw
      setLoading(false);
    }
  }, []);

  // Re-run whenever authLoading changes or user.id changes
  useEffect(() => {
    if (authLoading) return; // wait for auth to stabilise
    loadAll(user?.id, user?.role);
  }, [authLoading, user?.id, loadAll]);

  // ── Merge progress into courses ──────────────────────────────────────────
  const coursesWithProgress = courses.map((c) => ({
    ...c,
    lessons: c.lessons.map((l) => ({ ...l, completed: progressMap[l.id] ?? false })),
  }));

  // ── Mutations ────────────────────────────────────────────────────────────

  const applyToCourse = useCallback(async (studentId: string, _name: string, courseId: string) => {
    const { error } = await supabase
      .from("enrollments")
      .insert({ student_id: studentId, course_id: courseId, status: "pending" });

    if (error) { console.error("applyToCourse:", error.message); return; }

    const { error: rpcErr } = await supabase.rpc("decrement_seats", { course_id_arg: courseId });
    if (rpcErr) console.error("decrement_seats:", rpcErr.message);

    await loadAll(user?.id, user?.role);
  }, [user, loadAll]);

  const updateEnrollmentStatus = useCallback(async (studentId: string, courseId: string, status: EnrollmentStatus) => {
    const { error } = await supabase
      .from("enrollments")
      .update({ status })
      .eq("student_id", studentId)
      .eq("course_id", courseId);

    if (error) { console.error("updateEnrollmentStatus:", error.message); return; }
    await loadAll(user?.id, user?.role);
  }, [user, loadAll]);

  const addCourse = useCallback(async (course: Omit<Course, "id">) => {
    const { data: courseRow, error } = await supabase
      .from("courses")
      .insert({
        title: course.title,
        description: course.description,
        instructor_id: course.instructorId,
        instructor_name: course.instructor,
        category: course.category,
        total_seats: course.totalSeats,
        seats_remaining: course.seatsRemaining,
      })
      .select("id")
      .single();

    if (error || !courseRow) { console.error("addCourse:", error?.message); return; }

    if (course.lessons.length > 0) {
      const lessonRows = course.lessons.map((l, idx) => ({
        course_id: (courseRow as any).id,
        title: l.title,
        type: l.type,
        url: l.url || null,
        storage_path: l.storagePath || null,
        order_index: idx,
      }));
      const { error: le } = await supabase.from("lessons").insert(lessonRows);
      if (le) console.error("addCourse lessons:", le.message);
    }

    await loadAll(user?.id, user?.role);
  }, [user, loadAll]);

  const toggleLessonComplete = useCallback(async (courseId: string, lessonId: string) => {
    if (!user) return;
    const current = progressMap[lessonId] ?? false;
    const next = !current;
    setProgressMap((prev) => ({ ...prev, [lessonId]: next }));

    const { error } = await supabase
      .from("lesson_progress")
      .upsert(
        { student_id: user.id, lesson_id: lessonId, completed: next },
        { onConflict: "student_id,lesson_id" }
      );
    if (error) {
      console.error("toggleLessonComplete:", error.message);
      setProgressMap((prev) => ({ ...prev, [lessonId]: current }));
    }
  }, [user, progressMap]);

  const getStudentProfile = useCallback(async (studentId: string): Promise<User | null> => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, bio")
      .eq("id", studentId)
      .single();
    if (error || !data) return null;
    return {
      id: (data as any).id, name: (data as any).name,
      email: (data as any).email, role: (data as any).role as "student" | "teacher",
      bio: (data as any).bio ?? "", avatar: "",
    };
  }, []);

  // Returns a map of lessonId → completed for a specific student/course (teacher use)
  const getStudentProgressForCourse = useCallback(async (
    studentId: string,
    courseId: string
  ): Promise<Record<string, boolean>> => {
    const course = courses.find((c) => c.id === courseId);
    if (!course || course.lessons.length === 0) return {};
    const lessonIds = course.lessons.map((l) => l.id);
    const { data, error } = await supabase
      .from("lesson_progress")
      .select("lesson_id, completed")
      .eq("student_id", studentId)
      .in("lesson_id", lessonIds);
    if (error) { console.error("getStudentProgressForCourse:", error.message); return {}; }
    const map: Record<string, boolean> = {};
    (data ?? []).forEach((p: any) => { map[p.lesson_id] = p.completed; });
    return map;
  }, [courses]);

  // ── Selectors ────────────────────────────────────────────────────────────

  const getStudentEnrollments = useCallback(
    (studentId: string) =>
      enrollments
        .filter((e) => e.studentId === studentId)
        .map((e) => ({ ...e, course: coursesWithProgress.find((c) => c.id === e.courseId)! }))
        .filter((e) => e.course),
    [enrollments, coursesWithProgress]
  );

  const getEnrollmentStatus = useCallback(
    (studentId: string, courseId: string) =>
      enrollments.find((e) => e.studentId === studentId && e.courseId === courseId)?.status ?? null,
    [enrollments]
  );

  const getCourseEnrollments = useCallback(
    (courseId: string) => enrollments.filter((e) => e.courseId === courseId),
    [enrollments]
  );

  const getTeacherCourses = useCallback(
    (teacherId: string) => coursesWithProgress.filter((c) => c.instructorId === teacherId),
    [coursesWithProgress]
  );

  const getStudentEnrollmentsForTeacher = useCallback(
    (studentId: string, teacherId: string) => {
      const ids = new Set(coursesWithProgress.filter((c) => c.instructorId === teacherId).map((c) => c.id));
      return enrollments.filter((e) => e.studentId === studentId && ids.has(e.courseId));
    },
    [enrollments, coursesWithProgress]
  );

  const refreshCourses = useCallback(async () => {
    await loadAll(user?.id, user?.role);
  }, [user, loadAll]);

  return (
    <CourseContext.Provider
      value={{
        courses: coursesWithProgress,
        enrollments,
        loading,
        applyToCourse,
        updateEnrollmentStatus,
        getStudentEnrollments,
        getEnrollmentStatus,
        getCourseEnrollments,
        getTeacherCourses,
        addCourse,
        toggleLessonComplete,
        getStudentProfile,
        getStudentEnrollmentsForTeacher,
        getStudentProgressForCourse,
        refreshCourses,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
};

export const useCourses = () => {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error("useCourses must be used within CourseProvider");
  return ctx;
};
