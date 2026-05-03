import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type MaintenanceIssue = Tables<"maintenance_issues">;

export const maintenanceService = {
  // Get all maintenance issues for the current user
  async getMaintenanceIssues() {
    const { data, error } = await supabase
      .from("maintenance_issues")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching maintenance issues:", error);
      throw error;
    }

    return data || [];
  },

  // Get maintenance issues by status
  async getIssuesByStatus(status: string) {
    const { data, error } = await supabase
      .from("maintenance_issues")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching issues by status:", error);
      throw error;
    }

    return data || [];
  },

  // Create a new maintenance issue
  async createIssue(issue: {
    property_name: string;
    title: string;
    description?: string;
    priority: string;
    due_date?: string;
    photo_url?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    const { data, error } = await supabase
      .from("maintenance_issues")
      .insert({
        user_id: user.id,
        ...issue
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating maintenance issue:", error);
      throw error;
    }

    return data;
  },

  // Update maintenance issue status
  async updateIssueStatus(issueId: string, status: string) {
    const { data, error } = await supabase
      .from("maintenance_issues")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", issueId)
      .select()
      .single();

    if (error) {
      console.error("Error updating issue status:", error);
      throw error;
    }

    return data;
  },

  // Assign issue to team member
  async assignIssue(issueId: string, assignedTo: string) {
    const { data, error } = await supabase
      .from("maintenance_issues")
      .update({ assigned_to: assignedTo, updated_at: new Date().toISOString() })
      .eq("id", issueId)
      .select()
      .single();

    if (error) {
      console.error("Error assigning issue:", error);
      throw error;
    }

    return data;
  },

  // Delete maintenance issue
  async deleteIssue(issueId: string) {
    const { error } = await supabase
      .from("maintenance_issues")
      .delete()
      .eq("id", issueId);

    if (error) {
      console.error("Error deleting issue:", error);
      throw error;
    }
  }
};