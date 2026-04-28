import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { CourseProvider } from "@/contexts/CourseContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import CourseCatalog from "./pages/CourseCatalog";
import Classroom from "./pages/Classroom";
import Profile from "./pages/Profile";
import TeacherDashboard from "./pages/TeacherDashboard";
import CreateCourse from "./pages/CreateCourse";
import Applicants from "./pages/Applicants";
import StudentProfileView from "./pages/StudentProfileView";
import MyCourses from "./pages/MyCourses";
import TeacherCourseDetail from "./pages/TeacherCourseDetail";
import NotFound from "./pages/NotFound";
import { PageTransition } from "./components/PageTransition";

const queryClient = new QueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Index /></PageTransition>} />
        <Route path="/login" element={<PageTransition><Login /></PageTransition>} />
        <Route path="/signup" element={<PageTransition><Signup /></PageTransition>} />
        <Route path="/dashboard" element={<ProtectedRoute allowedRoles={["student"]}><PageTransition><Dashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/courses" element={<ProtectedRoute><PageTransition><CourseCatalog /></PageTransition></ProtectedRoute>} />
        <Route path="/classroom/:courseId" element={<ProtectedRoute allowedRoles={["student"]}><PageTransition><Classroom /></PageTransition></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><PageTransition><Profile /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/dashboard" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><TeacherDashboard /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/create-course" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><CreateCourse /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/applicants" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><Applicants /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/student/:studentId" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><StudentProfileView /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/my-courses" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><MyCourses /></PageTransition></ProtectedRoute>} />
        <Route path="/teacher/courses/:courseId" element={<ProtectedRoute allowedRoles={["teacher"]}><PageTransition><TeacherCourseDetail /></PageTransition></ProtectedRoute>} />
        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <CourseProvider>
            <AnimatedRoutes />
          </CourseProvider>
        </AuthProvider>
      </BrowserRouter>
      <SpeedInsights />
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
