export type TierLevel = 'free' | 'diy_pro' | 'business_owner' | 'professional_marketplace';

export type TaskStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type DifficultyLevel = 'easy' | 'medium' | 'hard';

export interface UserTier {
  id: string;
  user_id: string;
  tier_level: TierLevel;
  is_one_time: boolean;
  subscription_status: 'active' | 'canceled' | 'expired';
  stripe_subscription_id?: string;
  current_period_end?: string;
  tasks_this_month: number;
  created_at: string;
  updated_at: string;
}

export interface Task {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  photo_url?: string;
  audio_url?: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface Material {
  name: string;
  quantity: string;
  estimated_cost: number;
  where_to_buy: string;
  link?: string;
}

export interface Step {
  step_number: number;
  title: string;
  description: string;
  estimated_time: string;
  tips?: string[];
}

export interface TaskGuide {
  id: string;
  task_id: string;
  steps: Step[];
  materials: Material[];
  time_estimate: string;
  difficulty_level: DifficultyLevel;
  professional_cost_estimate: string;
  professional_time_estimate: string;
  total_material_cost: number;
  created_at: string;
}

export interface Professional {
  id: string;
  user_id: string;
  business_name: string;
  description?: string;
  service_types: string[];
  location?: string;
  hourly_rate?: number;
  rating: number;
  total_reviews: number;
  phone?: string;
  website?: string;
  portfolio_images: string[];
  verified: boolean;
  featured: boolean;
  created_at: string;
  updated_at: string;
}