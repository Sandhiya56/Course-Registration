# EduEnroll - Modern Learning Management System

EduEnroll is a comprehensive and visually stunning Learning Management System (LMS) designed for both educators and students. Built with a modern tech stack and a clean, minimalist design language (Rust & Ivory palette), it provides seamless course discovery, enrollment, and classroom management.

## 🚀 Features

### For Students
- **Course Catalog:** Browse and discover available courses.
- **Enrollment System:** Securely enroll in courses (with conflict handling to prevent race conditions).
- **Student Dashboard:** Overview of enrolled courses and upcoming tasks.
- **Classroom Interface:** Access gated course content, modules, and resources.
- **Profile Management:** Manage account details and preferences.

### For Teachers
- **Teacher Dashboard:** Comprehensive overview of created courses and student statistics.
- **Course Creation Studio:** Create and publish new courses with detailed modules.
- **Applicant Management:** View, approve, or manage course applicants.
- **Student Analytics:** View detailed profiles and progress of enrolled students.
- **Course Editing:** Maintain and update existing course content.

---

## 🛠️ Tech Stack & Core Components

This project leverages modern frontend tooling and a robust backend-as-a-service solution.

### Frontend
- **React (v18)** - Core UI library.
- **Vite** - High-performance build tool and development server.
- **TypeScript** - Strongly typed programming language.
- **React Router** - For client-side routing and navigation.
- **Tailwind CSS** - Utility-first styling framework.
- **Framer Motion** - Used for page transitions, micro-animations, and scroll effects.

### UI Components & Libraries
- **[shadcn/ui](https://ui.shadcn.com/)** - Core re-usable component system built on top of Radix UI.
- **Lucide React** - High-quality, customizable SVG icons.
- **React Hook Form & Zod** - For performant, flexible, and extensible form validation.
- **Sonner & Toast** - Toast notification system for user feedback.
- **Recharts** - For rendering beautiful data visualizations in dashboards.

### State & Data Management
- **TanStack React Query** - For declarative data fetching, caching, and state management.
- **React Context** - Used for global `AuthContext` and `CourseContext`.

### Backend & Infrastructure
- **Supabase** - Serves as the backend for:
  - **Authentication** (User signup, login, session management)
  - **PostgreSQL Database** (Courses, enrollments, users)
  - **Row Level Security (RLS)** (Ensuring users only access authorized data)
  - **Storage** (Secure file handling and asset storage)

---

## 📁 Project Structure

Here is a high-level overview of the `src` directory structure:

```text
src/
├── components/          # Reusable UI components (shadcn ui, layout, forms)
│   ├── ui/              # Base shadcn primitives (buttons, inputs, dialogs, etc.)
│   └── ...              # Custom components (PageTransition, ProtectedRoute, etc.)
├── contexts/            # React Context providers (AuthContext.tsx, CourseContext.tsx)
├── hooks/               # Custom React hooks (e.g., use-toast, use-mobile)
├── lib/                 # Utility functions and shared instances (supabase.ts, utils.ts)
├── pages/               # Top-level Page components (mapped to routes)
│   ├── Index.tsx        # Landing Page
│   ├── Dashboard.tsx    # Student Dashboard
│   ├── Classroom.tsx    # Student Course Viewer
│   ├── TeacherDashboard.tsx # Educator Dashboard
│   └── ...              # Other application pages
├── App.tsx              # Main Application Root & Router setup
├── index.css            # Global CSS and Tailwind directives
└── main.tsx             # React DOM entry point
```

---

## ⚙️ How to Setup & Run Locally (Soft Copy)

Follow these steps to set up the project on your local machine.

### Prerequisites
- Ensure you have **Node.js** (v18+) and **npm** (or `bun` / `yarn`) installed.
- You will need a **Supabase** project setup for your database and authentication.

### Installation

1. **Open your terminal** and navigate to the project root directory (`enroll-learn-hub`).

2. **Install dependencies:**
   Using npm:
   ```bash
   npm install
   ```
   *Or using bun (as this project contains a `bun.lockb`):*
   ```bash
   bun install
   ```

3. **Configure Environment Variables:**
   - Duplicate the `.env.example` file and rename it to `.env`.
   - Fill in your Supabase connection strings inside the `.env` file:
     ```env
     VITE_SUPABASE_URL=your-supabase-project-url
     VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
     ```

4. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   *Or using bun:*
   ```bash
   bun run dev
   ```

5. **Open the Application:**
   Click the local link provided in the terminal (usually `http://localhost:5173`) to view the application in your browser.
