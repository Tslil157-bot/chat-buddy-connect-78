-- Create feedback responses table
CREATE TABLE public.feedback_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  email TEXT,
  overall_rating INTEGER NOT NULL CHECK (overall_rating BETWEEN 1 AND 5),
  ease_of_use_rating INTEGER CHECK (ease_of_use_rating BETWEEN 1 AND 5),
  recommend_rating INTEGER CHECK (recommend_rating BETWEEN 1 AND 10),
  comments TEXT,
  source TEXT DEFAULT 'welcome_email',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.feedback_responses ENABLE ROW LEVEL SECURITY;

-- Anyone (including anon) can submit feedback
CREATE POLICY "Anyone can submit feedback"
ON public.feedback_responses
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Admins can view all feedback
CREATE POLICY "Admins can view all feedback"
ON public.feedback_responses
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

-- Users can view their own feedback
CREATE POLICY "Users can view own feedback"
ON public.feedback_responses
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE INDEX idx_feedback_created_at ON public.feedback_responses(created_at DESC);