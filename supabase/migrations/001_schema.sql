-- ============================================================
-- EduEnroll LMS - Supabase Migration
-- Run this entire script in your Supabase SQL Editor
-- ============================================================

-- ── 1. PROFILES ──────────────────────────────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  name        text not null,
  email       text not null,
  role        text not null check (role in ('student', 'teacher')),
  bio         text default '',
  created_at  timestamptz default now()
);

alter table public.profiles enable row level security;

-- Any authenticated user can read any profile
create policy "profiles: anyone authenticated can read"
  on public.profiles for select
  using (auth.uid() is not null);

-- Only own profile can be updated
create policy "profiles: user can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

-- Profile is created on signup (via trigger below)
create policy "profiles: user can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);


-- ── 2. COURSES ───────────────────────────────────────────────
create table if not exists public.courses (
  id               uuid primary key default gen_random_uuid(),
  title            text not null,
  description      text not null,
  instructor_id    uuid not null references public.profiles(id) on delete cascade,
  instructor_name  text not null,
  category         text not null,
  total_seats      integer not null default 30,
  seats_remaining  integer not null default 30,
  created_at       timestamptz default now()
);

alter table public.courses enable row level security;

-- Any authenticated user can read courses
create policy "courses: anyone authenticated can read"
  on public.courses for select
  using (auth.uid() is not null);

-- Only the instructor can create/edit/delete their own courses
create policy "courses: instructor can insert"
  on public.courses for insert
  with check (auth.uid() = instructor_id);

create policy "courses: instructor can update"
  on public.courses for update
  using (auth.uid() = instructor_id);

create policy "courses: instructor can delete"
  on public.courses for delete
  using (auth.uid() = instructor_id);


-- ── 3. LESSONS ───────────────────────────────────────────────
create table if not exists public.lessons (
  id            uuid primary key default gen_random_uuid(),
  course_id     uuid not null references public.courses(id) on delete cascade,
  title         text not null,
  type          text not null check (type in ('pdf', 'video')),
  url           text,           -- external URL (YouTube, etc.)
  storage_path  text,           -- Supabase Storage path (private bucket)
  order_index   integer not null default 0,
  created_at    timestamptz default now()
);

alter table public.lessons enable row level security;

-- Any authenticated user can read lessons
create policy "lessons: anyone authenticated can read"
  on public.lessons for select
  using (auth.uid() is not null);

-- Only the course instructor can write lessons
create policy "lessons: instructor can insert"
  on public.lessons for insert
  with check (
    auth.uid() = (select instructor_id from public.courses where id = course_id)
  );

create policy "lessons: instructor can update"
  on public.lessons for update
  using (
    auth.uid() = (select instructor_id from public.courses where id = course_id)
  );

create policy "lessons: instructor can delete"
  on public.lessons for delete
  using (
    auth.uid() = (select instructor_id from public.courses where id = course_id)
  );


-- ── 4. ENROLLMENTS ───────────────────────────────────────────
create table if not exists public.enrollments (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles(id) on delete cascade,
  course_id   uuid not null references public.courses(id) on delete cascade,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  applied_at  timestamptz default now(),
  unique (student_id, course_id)
);

alter table public.enrollments enable row level security;

-- Students can see their own enrollments
create policy "enrollments: student can read own"
  on public.enrollments for select
  using (auth.uid() = student_id);

-- Teachers can read enrollments for their own courses
create policy "enrollments: instructor can read own courses"
  on public.enrollments for select
  using (
    auth.uid() = (select instructor_id from public.courses where id = course_id)
  );

-- Students can apply (insert)
create policy "enrollments: student can apply"
  on public.enrollments for insert
  with check (auth.uid() = student_id);

-- Only the course instructor can update status
create policy "enrollments: instructor can update status"
  on public.enrollments for update
  using (
    auth.uid() = (select instructor_id from public.courses where id = course_id)
  );


-- ── 5. LESSON PROGRESS ───────────────────────────────────────
create table if not exists public.lesson_progress (
  id          uuid primary key default gen_random_uuid(),
  student_id  uuid not null references public.profiles(id) on delete cascade,
  lesson_id   uuid not null references public.lessons(id) on delete cascade,
  completed   boolean not null default false,
  updated_at  timestamptz default now(),
  unique (student_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

-- Students manage only their own progress
create policy "lesson_progress: student can read own"
  on public.lesson_progress for select
  using (auth.uid() = student_id);

create policy "lesson_progress: student can insert own"
  on public.lesson_progress for insert
  with check (auth.uid() = student_id);

create policy "lesson_progress: student can update own"
  on public.lesson_progress for update
  using (auth.uid() = student_id);

-- Teachers can read progress for students in their courses
create policy "lesson_progress: instructor can read for their courses"
  on public.lesson_progress for select
  using (
    exists (
      select 1 from public.lessons l
      join public.courses c on c.id = l.course_id
      where l.id = lesson_id
        and c.instructor_id = auth.uid()
    )
  );



-- ── 6. STORAGE BUCKET ────────────────────────────────────────
-- Create a private bucket for course files (PDFs and videos)
insert into storage.buckets (id, name, public)
values ('course-files', 'course-files', false)
on conflict (id) do nothing;

-- Instructors can upload to their course folder
create policy "storage: instructor can upload"
  on storage.objects for insert
  with check (
    bucket_id = 'course-files'
    and auth.uid() is not null
    and (
      select role from public.profiles where id = auth.uid()
    ) = 'teacher'
  );

-- Instructors can delete their own files
create policy "storage: instructor can delete own"
  on storage.objects for delete
  using (
    bucket_id = 'course-files'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- Enrolled (approved) students can read files
create policy "storage: approved students can read"
  on storage.objects for select
  using (
    bucket_id = 'course-files'
    and auth.uid() is not null
    and exists (
      select 1
      from public.enrollments e
      join public.lessons l on l.storage_path = name
      join public.courses c on c.id = l.course_id
      where e.student_id = auth.uid()
        and e.course_id = c.id
        and e.status = 'approved'
    )
  );

-- Instructors can also read their own files
create policy "storage: instructor can read own"
  on storage.objects for select
  using (
    bucket_id = 'course-files'
    and (
      select role from public.profiles where id = auth.uid()
    ) = 'teacher'
  );


-- ── 7. AUTO-CREATE PROFILE ON SIGNUP ────────────────────────
-- Trigger: automatically creates a profile row when a new auth user signs up.
-- The name/role metadata must be passed via supabase.auth.signUp({ data: { name, role } })
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- ── 8. HELPER FUNCTIONS ──────────────────────────────────────

-- Safely decrement seats_remaining (floor at 0).
-- Called by the frontend when a student applies to a course.
create or replace function public.decrement_seats(course_id_arg uuid)
returns void as $$
begin
  update public.courses
  set seats_remaining = greatest(0, seats_remaining - 1)
  where id = course_id_arg;
end;
$$ language plpgsql security definer;

