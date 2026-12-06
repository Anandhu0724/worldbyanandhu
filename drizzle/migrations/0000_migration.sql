CREATE TABLE public.guide_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question text NOT NULL,
  visitor_name text,
  contact text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.guide_questions TO service_role;
ALTER TABLE public.guide_questions ENABLE ROW LEVEL SECURITY;