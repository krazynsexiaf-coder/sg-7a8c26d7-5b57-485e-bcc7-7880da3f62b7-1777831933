-- Phase 3 Database Schema

-- Project Gallery for sharing completed projects
CREATE TABLE IF NOT EXISTS project_gallery (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  before_photo_url TEXT,
  after_photo_url TEXT,
  cost_saved DECIMAL(10,2),
  time_spent_hours INTEGER,
  difficulty_rating INTEGER CHECK (difficulty_rating >= 1 AND difficulty_rating <= 5),
  is_public BOOLEAN DEFAULT true,
  upvotes INTEGER DEFAULT 0,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project Gallery Comments
CREATE TABLE IF NOT EXISTS project_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES project_gallery(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  comment_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Project Gallery Upvotes
CREATE TABLE IF NOT EXISTS project_upvotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID NOT NULL REFERENCES project_gallery(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(project_id, user_id)
);

-- Professional Chat Messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  photo_url TEXT,
  is_quote BOOLEAN DEFAULT false,
  quote_amount DECIMAL(10,2),
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Step Progress Verification
CREATE TABLE IF NOT EXISTS step_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  user_photo_url TEXT NOT NULL,
  ai_verification_result TEXT, -- 'approved', 'warning', 'rejected'
  ai_feedback TEXT,
  verified_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Material Alternatives
CREATE TABLE IF NOT EXISTS material_alternatives (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  material_name TEXT NOT NULL,
  alternative_type TEXT NOT NULL, -- 'budget', 'premium', 'eco'
  alternative_name TEXT NOT NULL,
  price_difference DECIMAL(10,2),
  trade_offs TEXT,
  affiliate_link TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seasonal Maintenance Alerts
CREATE TABLE IF NOT EXISTS seasonal_alerts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  alert_type TEXT NOT NULL, -- 'gutter_cleaning', 'hvac_filter', 'winterize', etc.
  title TEXT NOT NULL,
  description TEXT,
  season TEXT, -- 'spring', 'summer', 'fall', 'winter'
  frequency_months INTEGER, -- How often to repeat
  last_completed TIMESTAMP WITH TIME ZONE,
  next_due TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User Home Profile (for personalized alerts)
CREATE TABLE IF NOT EXISTS user_home_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  house_age INTEGER,
  square_footage INTEGER,
  location TEXT,
  climate_zone TEXT,
  has_hvac BOOLEAN DEFAULT false,
  has_pool BOOLEAN DEFAULT false,
  has_lawn BOOLEAN DEFAULT false,
  roof_age INTEGER,
  water_heater_age INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS Policies for Project Gallery
ALTER TABLE project_gallery ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_gallery"
  ON project_gallery FOR SELECT
  USING (is_public = true OR auth.uid() = user_id);

CREATE POLICY "users_insert_own_projects"
  ON project_gallery FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_update_own_projects"
  ON project_gallery FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "users_delete_own_projects"
  ON project_gallery FOR DELETE
  USING (auth.uid() = user_id);

-- RLS for Comments
ALTER TABLE project_comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_comments"
  ON project_comments FOR SELECT
  USING (true);

CREATE POLICY "users_insert_comments"
  ON project_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "users_delete_own_comments"
  ON project_comments FOR DELETE
  USING (auth.uid() = user_id);

-- RLS for Upvotes
ALTER TABLE project_upvotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_upvotes"
  ON project_upvotes FOR SELECT
  USING (true);

CREATE POLICY "users_manage_upvotes"
  ON project_upvotes FOR ALL
  USING (auth.uid() = user_id);

-- RLS for Chat Messages
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_read_own_messages"
  ON chat_messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "users_send_messages"
  ON chat_messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "users_update_own_messages"
  ON chat_messages FOR UPDATE
  USING (auth.uid() = receiver_id);

-- RLS for Step Verifications
ALTER TABLE step_verifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_read_own_verifications"
  ON step_verifications FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE tasks.id = step_verifications.task_id
      AND tasks.user_id = auth.uid()
    )
  );

CREATE POLICY "users_create_verifications"
  ON step_verifications FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tasks
      WHERE tasks.id = step_verifications.task_id
      AND tasks.user_id = auth.uid()
    )
  );

-- RLS for Material Alternatives
ALTER TABLE material_alternatives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public_read_alternatives"
  ON material_alternatives FOR SELECT
  USING (true);

-- RLS for Seasonal Alerts
ALTER TABLE seasonal_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_alerts"
  ON seasonal_alerts FOR ALL
  USING (auth.uid() = user_id);

-- RLS for Home Profiles
ALTER TABLE user_home_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_manage_own_profile"
  ON user_home_profiles FOR ALL
  USING (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_project_gallery_user ON project_gallery(user_id);
CREATE INDEX idx_project_gallery_public ON project_gallery(is_public) WHERE is_public = true;
CREATE INDEX idx_project_comments_project ON project_comments(project_id);
CREATE INDEX idx_chat_messages_task ON chat_messages(task_id);
CREATE INDEX idx_chat_messages_users ON chat_messages(sender_id, receiver_id);
CREATE INDEX idx_step_verifications_task ON step_verifications(task_id);
CREATE INDEX idx_seasonal_alerts_user ON seasonal_alerts(user_id);
CREATE INDEX idx_seasonal_alerts_next_due ON seasonal_alerts(next_due) WHERE is_active = true;