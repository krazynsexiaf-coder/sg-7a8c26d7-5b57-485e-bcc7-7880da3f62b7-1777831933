-- Create user_tiers table to track subscription levels
CREATE TABLE user_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  tier_level TEXT NOT NULL CHECK (tier_level IN ('free', 'diy_pro', 'business_owner', 'professional_marketplace')),
  is_one_time BOOLEAN DEFAULT false,
  subscription_status TEXT CHECK (subscription_status IN ('active', 'canceled', 'expired')) DEFAULT 'active',
  stripe_subscription_id TEXT,
  current_period_end TIMESTAMP WITH TIME ZONE,
  tasks_this_month INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create tasks table for task submissions
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  photo_url TEXT,
  audio_url TEXT,
  status TEXT CHECK (status IN ('pending', 'processing', 'completed', 'failed')) DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create task_guides table for AI-generated guides
CREATE TABLE task_guides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  steps JSONB NOT NULL DEFAULT '[]',
  materials JSONB NOT NULL DEFAULT '[]',
  time_estimate TEXT,
  difficulty_level TEXT CHECK (difficulty_level IN ('easy', 'medium', 'hard')),
  professional_cost_estimate TEXT,
  professional_time_estimate TEXT,
  total_material_cost NUMERIC(10,2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create professionals table for marketplace
CREATE TABLE professionals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  business_name TEXT NOT NULL,
  description TEXT,
  service_types TEXT[] DEFAULT '{}',
  location TEXT,
  hourly_rate NUMERIC(10,2),
  rating NUMERIC(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  phone TEXT,
  website TEXT,
  portfolio_images TEXT[] DEFAULT '{}',
  verified BOOLEAN DEFAULT false,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_user_tiers_user_id ON user_tiers(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_task_guides_task_id ON task_guides(task_id);
CREATE INDEX idx_professionals_user_id ON professionals(user_id);
CREATE INDEX idx_professionals_service_types ON professionals USING GIN(service_types);

-- Enable RLS
ALTER TABLE user_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_tiers
CREATE POLICY "Users can view their own tier" ON user_tiers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own tier" ON user_tiers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tier" ON user_tiers FOR UPDATE USING (auth.uid() = user_id);

-- RLS Policies for tasks
CREATE POLICY "Users can view their own tasks" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create tasks" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own tasks" ON tasks FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own tasks" ON tasks FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for task_guides
CREATE POLICY "Users can view guides for their tasks" ON task_guides FOR SELECT 
  USING (EXISTS (SELECT 1 FROM tasks WHERE tasks.id = task_guides.task_id AND tasks.user_id = auth.uid()));
CREATE POLICY "System can create guides" ON task_guides FOR INSERT WITH CHECK (true);

-- RLS Policies for professionals (public read, own write)
CREATE POLICY "Public can view professionals" ON professionals FOR SELECT USING (true);
CREATE POLICY "Users can create professional profile" ON professionals FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their professional profile" ON professionals FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their professional profile" ON professionals FOR DELETE USING (auth.uid() = user_id);