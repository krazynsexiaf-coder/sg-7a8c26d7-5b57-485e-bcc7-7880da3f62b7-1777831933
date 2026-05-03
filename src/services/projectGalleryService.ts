import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type ProjectGallery = Tables<"project_gallery">;
export type ProjectComment = Tables<"project_comments">;

export const projectGalleryService = {
  // Get all public projects for gallery
  async getPublicProjects(limit: number = 50) {
    const { data, error } = await supabase
      .from("project_gallery")
      .select(`
        *,
        profiles!project_gallery_user_id_fkey(full_name, avatar_url)
      `)
      .eq("is_public", true)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) {
      console.error("Error fetching public projects:", error);
      throw error;
    }

    return data || [];
  },

  // Get user's own projects
  async getUserProjects(userId: string) {
    const { data, error } = await supabase
      .from("project_gallery")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching user projects:", error);
      throw error;
    }

    return data || [];
  },

  // Create new gallery project
  async createProject(project: {
    task_id: string;
    title: string;
    description?: string;
    before_photo_url?: string;
    after_photo_url?: string;
    cost_saved?: number;
    time_spent_hours?: number;
    difficulty_rating?: number;
    is_public?: boolean;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("project_gallery")
      .insert({
        user_id: user.id,
        ...project
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating project:", error);
      throw error;
    }

    return data;
  },

  // Upvote a project
  async upvoteProject(projectId: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    // Check if already upvoted
    const { data: existing } = await supabase
      .from("project_upvotes")
      .select("id")
      .eq("project_id", projectId)
      .eq("user_id", user.id)
      .single();

    if (existing) {
      // Remove upvote
      await supabase
        .from("project_upvotes")
        .delete()
        .eq("project_id", projectId)
        .eq("user_id", user.id);

      // Decrement counter
      await supabase.rpc("decrement_upvotes", { project_id: projectId });
    } else {
      // Add upvote
      await supabase
        .from("project_upvotes")
        .insert({ project_id: projectId, user_id: user.id });

      // Increment counter
      await supabase.rpc("increment_upvotes", { project_id: projectId });
    }
  },

  // Increment view count
  async incrementViews(projectId: string) {
    await supabase.rpc("increment_views", { project_id: projectId });
  },

  // Add comment
  async addComment(projectId: string, commentText: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("project_comments")
      .insert({
        project_id: projectId,
        user_id: user.id,
        comment_text: commentText
      })
      .select()
      .single();

    if (error) {
      console.error("Error adding comment:", error);
      throw error;
    }

    return data;
  },

  // Get project comments
  async getProjectComments(projectId: string) {
    const { data, error } = await supabase
      .from("project_comments")
      .select(`
        *,
        profiles!project_comments_user_id_fkey(full_name, avatar_url)
      `)
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching comments:", error);
      throw error;
    }

    return data || [];
  }
};