CREATE TYPE public.pricing_type AS ENUM ('completely_free','free_tier','open_source','paid','free_trial');

CREATE TABLE public.categories (
  slug text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'sparkles',
  sort_order int NOT NULL DEFAULT 0
);
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT ALL ON public.categories TO service_role;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Categories are public" ON public.categories FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.tools (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  tagline text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  logo_url text,
  website_url text NOT NULL,
  category_slug text NOT NULL REFERENCES public.categories(slug) ON UPDATE CASCADE,
  pricing_type public.pricing_type NOT NULL,
  pricing_details text NOT NULL DEFAULT '',
  features text[] NOT NULL DEFAULT '{}',
  pros text[] NOT NULL DEFAULT '{}',
  cons text[] NOT NULL DEFAULT '{}',
  platforms text[] NOT NULL DEFAULT '{}',
  use_cases text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  popularity int NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  is_trending boolean NOT NULL DEFAULT false,
  is_sample boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'published',
  source text NOT NULL DEFAULT 'manual',
  external_id text,
  last_verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  search_vector tsvector GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(name,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(tagline,'')), 'B') ||
    setweight(to_tsvector('english', coalesce(description,'')), 'C')
  ) STORED
);
CREATE UNIQUE INDEX tools_source_external_idx ON public.tools(source, external_id) WHERE external_id IS NOT NULL;
CREATE INDEX tools_category_idx ON public.tools(category_slug);
CREATE INDEX tools_pricing_idx ON public.tools(pricing_type);
CREATE INDEX tools_popularity_idx ON public.tools(popularity DESC);
CREATE INDEX tools_created_idx ON public.tools(created_at DESC);
CREATE INDEX tools_search_idx ON public.tools USING gin(search_vector);
CREATE INDEX tools_tags_idx ON public.tools USING gin(tags);
GRANT SELECT ON public.tools TO anon, authenticated;
GRANT ALL ON public.tools TO service_role;
ALTER TABLE public.tools ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published tools are public" ON public.tools FOR SELECT TO anon, authenticated USING (status = 'published');

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can send a message" ON public.contact_messages FOR INSERT TO anon, authenticated WITH CHECK (true);

INSERT INTO public.categories (slug,name,description,icon,sort_order) VALUES
('chatbots','AI Chatbots','Conversational assistants for questions, ideas and everyday tasks.','message-square',1),
('writing','Writing and Content','Draft, edit, translate and polish written content.','pen-line',2),
('image-generation','Image Generation','Create and edit images from text prompts.','image',3),
('video-generation','Video Generation','Generate, edit and enhance video with AI.','clapperboard',4),
('audio-music','Audio and Music','Compose music, clean up audio and transcribe sound.','music',5),
('voice-generation','Voice Generation','Text-to-speech, voice cloning and dubbing.','mic',6),
('coding','Coding and Development','Code assistants, app builders and developer tools.','code',7),
('productivity','Productivity','Notes, meetings, presentations and getting things done.','zap',8),
('business-marketing','Business and Marketing','Copywriting, sales and marketing workflows.','briefcase',9),
('education','Education','Learning aids, tutoring and study tools.','graduation-cap',10),
('research','Research','Search, summarise and analyse sources and papers.','search',11),
('automation','Automation','Connect apps and automate workflows with AI.','workflow',12),
('design','Design','Design, layout and creative tooling powered by AI.','palette',13),
('data-analysis','Data Analysis','Analyse spreadsheets, datasets and build insights.','bar-chart-3',14),
('other','Other AI Tools','Useful AI tools that do not fit elsewhere.','box',15);