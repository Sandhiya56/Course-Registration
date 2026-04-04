import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useCourses } from "@/contexts/CourseContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle, XCircle, BookOpen, Clock, Mail, User, Loader2 } from "lucide-react";
import type { User as UserType } from "@/contexts/AuthContext";

const StudentProfileView = () => {
  const { studentId } = useParams<{ studentId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { getStudentProfile, getStudentEnrollmentsForTeacher, updateEnrollmentStatus, courses } = useCourses();
  const { toast } = useToast();

  const [student, setStudent] = useState<UserType | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (!studentId) return;
    setLoadingProfile(true);
    getStudentProfile(studentId).then((profile) => {
      setStudent(profile);
      setLoadingProfile(false);
    });
  }, [studentId, getStudentProfile]);

  const enrollments = getStudentEnrollmentsForTeacher(studentId || "", user?.id || "");

  const handleAction = async (courseId: string, action: "approved" | "rejected") => {
    if (!student) return;
    await updateEnrollmentStatus(student.id, courseId, action);
    toast({
      title: `Student ${action}`,
      description: action === "approved"
        ? "The student now has access to the classroom."
        : "The application has been rejected.",
    });
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="flex items-center justify-center pt-32">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </main>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="mx-auto max-w-3xl px-6 pt-24 pb-16 text-center">
          <p className="text-muted-foreground">Student not found.</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Go Back
          </Button>
        </main>
      </div>
    );
  }

  const initials = student.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 pt-24 pb-16">
        <Button variant="ghost" size="sm" className="mb-6" onClick={() => navigate(-1)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Applicants
        </Button>

        {/* Student Profile Header */}
        <Card className="mb-6">
          <CardContent className="flex flex-col items-center gap-4 p-8 sm:flex-row sm:items-start">
            <Avatar className="h-20 w-20 text-2xl">
              <AvatarFallback className="bg-primary/10 text-primary text-xl font-semibold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-2xl font-bold text-foreground">{student.name}</h1>
              <div className="mt-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
                  <Mail className="h-4 w-4" />
                  {student.email}
                </div>
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
                  <User className="h-4 w-4" />
                  <Badge variant="secondary" className="capitalize">{student.role}</Badge>
                </div>
              </div>
              {student.bio && (
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{student.bio}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Enrolled / Applied Courses with this teacher */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5 text-primary" />
              Course Applications
            </CardTitle>
          </CardHeader>
          <CardContent>
            {enrollments.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No applications from this student for your courses.
              </p>
            ) : (
              <div className="space-y-4">
                {enrollments.map((enrollment) => {
                  const course = courses.find((c) => c.id === enrollment.courseId);
                  return (
                    <div
                      key={enrollment.courseId}
                      className="flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <p className="font-medium text-foreground">
                          {course?.title || "Unknown Course"}
                        </p>
                        <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            Applied: {enrollment.appliedAt}
                          </span>
                          <Badge
                            variant={
                              enrollment.status === "approved"
                                ? "secondary"
                                : enrollment.status === "rejected"
                                ? "destructive"
                                : "outline"
                            }
                            className={
                              enrollment.status === "pending"
                                ? "border-yellow-400 text-yellow-600"
                                : ""
                            }
                          >
                            {enrollment.status}
                          </Badge>
                        </div>
                      </div>

                      {enrollment.status === "pending" && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="active:scale-[0.97]"
                            onClick={() => handleAction(enrollment.courseId, "approved")}
                          >
                            <CheckCircle className="mr-1 h-3.5 w-3.5" /> Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-destructive active:scale-[0.97]"
                            onClick={() => handleAction(enrollment.courseId, "rejected")}
                          >
                            <XCircle className="mr-1 h-3.5 w-3.5" /> Reject
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default StudentProfileView;
