
ALTER TABLE public.business_categories 
ADD COLUMN description text NOT NULL DEFAULT '',
ADD COLUMN group_name text NOT NULL DEFAULT 'כללי';
