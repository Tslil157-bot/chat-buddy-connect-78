
CREATE TABLE public.business_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  value text NOT NULL UNIQUE,
  label text NOT NULL,
  emoji text NOT NULL DEFAULT '💼',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.business_categories ENABLE ROW LEVEL SECURITY;

-- Anyone can read categories
CREATE POLICY "Anyone can read categories" ON public.business_categories
  FOR SELECT TO authenticated USING (true);

-- Only admins can manage categories
CREATE POLICY "Admins can insert categories" ON public.business_categories
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update categories" ON public.business_categories
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete categories" ON public.business_categories
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Seed with existing categories
INSERT INTO public.business_categories (value, label, emoji, sort_order) VALUES
  ('fruits', 'חנות פירות', '🍎', 1),
  ('realestate', 'נדל"ן', '🏠', 2),
  ('restaurant', 'מסעדה', '🍕', 3),
  ('beauty', 'מכון יופי', '💅', 4),
  ('gym', 'חדר כושר', '💪', 5),
  ('lawyer', 'עורך דין', '⚖️', 6),
  ('dental', 'מרפאת שיניים', '🦷', 7),
  ('cleaning', 'ניקיון', '🧹', 8),
  ('garage', 'מוסך', '🔧', 9),
  ('insurance', 'ביטוח', '🛡️', 10),
  ('photographer', 'צלם', '📸', 11),
  ('pets', 'חיות מחמד', '🐾', 12),
  ('flowers', 'חנות פרחים', '💐', 13),
  ('travel', 'סוכנות נסיעות', '✈️', 14),
  ('fashion', 'אופנה', '👗', 15),
  ('headcovers', 'כיסויי ראש', '🧕', 16),
  ('jewelry', 'תכשיטים', '💎', 17),
  ('shoes', 'נעליים', '👟', 18),
  ('electronics', 'אלקטרוניקה', '📱', 19),
  ('furniture', 'רהיטים', '🛋️', 20),
  ('cosmetics', 'קוסמטיקה', '💄', 21),
  ('baby', 'תינוקות', '👶', 22),
  ('ambulance', 'אמבולנס', '🚑', 23),
  ('cellular', 'סלולר', '📱', 24),
  ('general', 'כללי', '💼', 25);
