import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type StepVerification = Tables<"step_verifications">;

export const verificationService = {
  // Submit step verification photo
  async verifyStep(taskId: string, stepNumber: number, photoUrl: string) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Not authenticated");

    // Upload verification photo to Supabase Storage
    const fileName = `${user.id}/${taskId}/step-${stepNumber}-${Date.now()}.jpg`;
    
    // Create verification record (AI analysis would happen server-side)
    const { data, error } = await supabase
      .from("step_verifications")
      .insert({
        task_id: taskId,
        step_number: stepNumber,
        user_photo_url: photoUrl,
        ai_verification_result: "pending" // Would be updated by AI service
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating verification:", error);
      throw error;
    }

    return data;
  },

  // Get verifications for a task
  async getTaskVerifications(taskId: string) {
    const { data, error } = await supabase
      .from("step_verifications")
      .select("*")
      .eq("task_id", taskId)
      .order("step_number", { ascending: true });

    if (error) {
      console.error("Error fetching verifications:", error);
      throw error;
    }

    return data || [];
  },

  // Mock AI verification (would be replaced with actual AI service)
  async performAIVerification(verificationId: string, photoUrl: string) {
    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock verification result (in production, this would call OpenAI Vision API)
    const mockResults = [
      {
        result: "approved",
        feedback: "Great work! The pipe fitting is secure and properly aligned. You can proceed to the next step."
      },
      {
        result: "warning",
        feedback: "Good progress! However, the joint appears slightly loose. Tighten by another 1/4 turn before proceeding."
      },
      {
        result: "approved",
        feedback: "Perfect! The paint coverage is even and smooth. Allow 4 hours to dry before applying second coat."
      }
    ];

    const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];

    const { data, error } = await supabase
      .from("step_verifications")
      .update({
        ai_verification_result: randomResult.result,
        ai_feedback: randomResult.feedback
      })
      .eq("id", verificationId)
      .select()
      .single();

    if (error) {
      console.error("Error updating verification:", error);
      throw error;
    }

    return data;
  }
};