import { supabase } from "@/integrations/supabase/client";
import type { UserTier, TierLevel } from "@/types";

export const tierService = {
  async getUserTier(userId: string): Promise<UserTier | null> {
    const { data, error } = await supabase
      .from("user_tiers")
      .select("*")
      .eq("user_id", userId)
      .single();

    if (error) {
      console.error("Error fetching user tier:", error);
      return null;
    }

    return data as unknown as UserTier;
  },

  async createUserTier(userId: string, tierLevel: TierLevel = 'free'): Promise<UserTier | null> {
    const { data, error } = await supabase
      .from("user_tiers")
      .insert({
        user_id: userId,
        tier_level: tierLevel,
        tasks_this_month: 0
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating user tier:", error);
      return null;
    }

    return data as unknown as UserTier;
  },

  async updateTier(userId: string, tierLevel: TierLevel, isOneTime: boolean = false): Promise<boolean> {
    const { error } = await supabase
      .from("user_tiers")
      .update({ 
        tier_level: tierLevel,
        is_one_time: isOneTime,
        updated_at: new Date().toISOString()
      })
      .eq("user_id", userId);

    if (error) {
      console.error("Error updating tier:", error);
      return false;
    }

    return true;
  },

  async incrementTaskCount(userId: string): Promise<boolean> {
    const { data: currentTier } = await supabase
      .from("user_tiers")
      .select("tasks_this_month")
      .eq("user_id", userId)
      .single();

    if (!currentTier) return false;

    const { error } = await supabase
      .from("user_tiers")
      .update({ tasks_this_month: currentTier.tasks_this_month + 1 })
      .eq("user_id", userId);

    if (error) {
      console.error("Error incrementing task count:", error);
      return false;
    }

    return true;
  },

  canCreateTask(tier: UserTier): boolean {
    if (tier.tier_level === 'free') {
      return true; // Free users can always create tasks
    }
    
    if (tier.tier_level === 'diy_pro' && !tier.is_one_time) {
      return tier.tasks_this_month < 10;
    }

    return true; // Business and Professional tiers have unlimited
  },

  getTierFeatures(tierLevel: TierLevel) {
    const features = {
      free: {
        name: "Free",
        price: 0,
        features: [
          "AI task analysis",
          "First 3 steps of guide",
          "First 3-4 materials listed",
          "Basic task tracking"
        ],
        limitations: [
          "Full materials list blurred",
          "Professional quotes hidden",
          "Time estimates hidden"
        ]
      },
      diy_pro: {
        name: "DIY Pro",
        price: 4.99,
        oneTimePrice: 9.99,
        features: [
          "Full step-by-step guides",
          "Complete materials list with costs",
          "Where to buy sourcing links",
          "Time estimates",
          "Professional service quotes",
          "Up to 10 tasks/month"
        ]
      },
      business_owner: {
        name: "Business Owner",
        price: 19.99,
        features: [
          "Everything in DIY Pro",
          "Unlimited tasks",
          "Maintenance workflow center",
          "Calendar scheduling",
          "Team member access (2-3 users)",
          "Priority support"
        ]
      },
      professional_marketplace: {
        name: "Professional Marketplace",
        price: 49.99,
        features: [
          "Everything in Business Owner",
          "Professional listing on marketplace",
          "Lead generation",
          "Analytics dashboard",
          "Priority placement",
          "Verified badge"
        ]
      }
    };

    return features[tierLevel];
  }
};