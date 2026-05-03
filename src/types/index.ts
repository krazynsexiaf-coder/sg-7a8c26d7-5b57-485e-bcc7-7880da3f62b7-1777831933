// Core Task Types
export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  photo_url?: string;
  audio_url?: string;
  status: 'pending' | 'processing' | 'completed' | 'error' | 'failed';
  created_at: string;
  updated_at: string;
}

export interface TaskGuide {
  id: string;
  task_id: string;
  materials: Material[];
  steps: Step[];
  time_estimate: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced' | 'easy' | 'medium' | 'hard';
  total_material_cost: number;
  professional_cost_estimate: string;
  professional_time_estimate?: string;
  created_at: string;
}

export interface Material {
  name: string;
  quantity: string;
  estimated_cost: number;
  where_to_buy?: string;
  alternatives?: MaterialAlternative[];
}

export interface MaterialAlternative {
  name: string;
  type: 'budget' | 'premium' | 'eco';
  estimated_cost: number;
  pros: string[];
  cons: string[];
}

export interface Step {
  step_number: number;
  title: string;
  description: string;
  estimated_time: string;
  tips?: string[];
  safety_warnings?: string[];
}

// User & Tier Types
export interface UserTier {
  id: string;
  user_id: string;
  tier_level: TierLevel;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  current_period_end?: string;
  is_one_time?: boolean;
  tasks_this_month?: number;
  created_at: string;
  updated_at: string;
}

export type TierLevel = 'free' | 'diy_pro' | 'business_owner' | 'professional_marketplace';