import { supabase } from "@/integrations/supabase/client";
import type { Task, TaskGuide, Material, Step } from "@/types";

export const aiService = {
  async generateTaskGuide(task: Task): Promise<TaskGuide | null> {
    try {
      // Update task status to processing
      await supabase
        .from("tasks")
        .update({ status: 'processing' })
        .eq("id", task.id);

      // Simulate AI processing (in production, this would call an AI API)
      // For now, generate realistic demo data based on the task
      const guide = await this.generateGuideContent(task);

      // Save guide to database
      const { data, error } = await supabase
        .from("task_guides")
        .insert({
          task_id: task.id,
          difficulty_level: guide.difficulty_level,
          time_estimate: guide.time_estimate,
          professional_time_estimate: guide.professional_time_estimate,
          total_material_cost: guide.total_material_cost,
          professional_cost_estimate: guide.professional_cost_estimate,
          steps: guide.steps,
          materials: guide.materials
        })
        .select()
        .single();

      if (error) {
        console.error("Error saving guide:", error);
        await supabase
          .from("tasks")
          .update({ status: 'failed' })
          .eq("id", task.id);
        return null;
      }

      // Update task status to completed
      await supabase
        .from("tasks")
        .update({ status: 'completed' })
        .eq("id", task.id);

      return data as unknown as TaskGuide;
    } catch (error) {
      console.error("Error generating guide:", error);
      await supabase
        .from("tasks")
        .update({ status: 'failed' })
        .eq("id", task.id);
      return null;
    }
  },

  async generateGuideContent(task: Task): Promise<Omit<TaskGuide, 'id' | 'task_id' | 'created_at'>> {
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate realistic guide based on task title/description
    const isPlumbing = task.title.toLowerCase().includes('faucet') || 
                       task.title.toLowerCase().includes('pipe') ||
                       task.title.toLowerCase().includes('leak');
    
    const isPainting = task.title.toLowerCase().includes('paint');
    const isElectrical = task.title.toLowerCase().includes('light') || 
                         task.title.toLowerCase().includes('outlet') ||
                         task.title.toLowerCase().includes('switch');

    let difficulty: 'easy' | 'medium' | 'hard';
    let timeEstimate: string;
    let professionalTimeEstimate: string;
    let materialCost: number;
    let professionalCost: string;
    let materials: Material[];
    let steps: Step[];

    if (isPlumbing) {
      difficulty = 'medium';
      timeEstimate = '2-3 hours';
      professionalTimeEstimate = '1-2 hours';
      materialCost = 85;
      professionalCost = '$150-$250';
      materials = [
        { name: 'Replacement Faucet', quantity: '1', estimated_cost: 45, where_to_buy: 'Home Depot, Lowes' },
        { name: 'Plumber\'s Putty', quantity: '1 tub', estimated_cost: 8, where_to_buy: 'Hardware store' },
        { name: 'Adjustable Wrench', quantity: '1', estimated_cost: 15, where_to_buy: 'Home Depot' },
        { name: 'Basin Wrench', quantity: '1', estimated_cost: 12, where_to_buy: 'Home Depot' },
        { name: 'Teflon Tape', quantity: '1 roll', estimated_cost: 3, where_to_buy: 'Hardware store' },
        { name: 'Bucket', quantity: '1', estimated_cost: 8, where_to_buy: 'Any store' }
      ];
      steps = [
        {
          step_number: 1,
          title: 'Turn off water supply',
          description: 'Locate the shut-off valves under the sink and turn them clockwise to close. Turn on the faucet to release any remaining water pressure.',
          estimated_time: '5 minutes',
          tips: ['Place a bucket under the pipes to catch any dripping water', 'If valves are stuck, use WD-40 and let sit for 10 minutes']
        },
        {
          step_number: 2,
          title: 'Disconnect water supply lines',
          description: 'Use an adjustable wrench to disconnect the hot and cold water supply lines from the faucet. Have your bucket ready to catch any water.',
          estimated_time: '10 minutes',
          tips: ['Label the hot and cold lines so you reconnect them correctly', 'Take a photo before disconnecting for reference']
        },
        {
          step_number: 3,
          title: 'Remove old faucet',
          description: 'From underneath the sink, use a basin wrench to loosen and remove the mounting nuts that hold the faucet in place. Lift the old faucet out from above.',
          estimated_time: '20 minutes',
          tips: ['Basin wrenches are specifically designed for this tight space', 'Clean the sink surface thoroughly before installing new faucet']
        },
        {
          step_number: 4,
          title: 'Install new faucet',
          description: 'Apply plumber\'s putty around the base of the new faucet. Insert it through the mounting holes and secure from below with the provided mounting nuts.',
          estimated_time: '30 minutes',
          tips: ['Don\'t overtighten - just snug enough to prevent movement', 'Wipe away excess putty that squeezes out']
        },
        {
          step_number: 5,
          title: 'Connect water supply lines',
          description: 'Wrap Teflon tape around the threads (3-4 wraps clockwise). Connect hot and cold supply lines to the appropriate faucet connections.',
          estimated_time: '15 minutes',
          tips: ['Hot is typically on the left, cold on the right', 'Hand-tighten first, then use wrench for final quarter turn']
        },
        {
          step_number: 6,
          title: 'Test for leaks',
          description: 'Slowly turn on the shut-off valves. Turn on the faucet and check all connections for leaks. Tighten if necessary.',
          estimated_time: '10 minutes',
          tips: ['Let water run for 2-3 minutes while checking', 'Dry all connections first so new leaks are obvious']
        }
      ];
    } else if (isPainting) {
      difficulty = 'easy';
      timeEstimate = '4-6 hours';
      professionalTimeEstimate = '2-3 hours';
      materialCost = 65;
      professionalCost = '$200-$400';
      materials = [
        { name: 'Interior Paint (1 gallon)', quantity: '2 gallons', estimated_cost: 30, where_to_buy: 'Home Depot, Sherwin Williams' },
        { name: 'Paint Primer', quantity: '1 gallon', estimated_cost: 20, where_to_buy: 'Paint store' },
        { name: 'Paint Roller & Tray Set', quantity: '1 set', estimated_cost: 15, where_to_buy: 'Hardware store' },
        { name: 'Painter\'s Tape', quantity: '2 rolls', estimated_cost: 8, where_to_buy: 'Any store' },
        { name: 'Drop Cloths', quantity: '2', estimated_cost: 12, where_to_buy: 'Home Depot' }
      ];
      steps = [
        {
          step_number: 1,
          title: 'Prepare the room',
          description: 'Remove furniture or move to center and cover with drop cloths. Remove outlet covers, light switch plates, and wall decorations.',
          estimated_time: '30 minutes',
          tips: ['Store screws in labeled bags', 'Take photos of wall hangings for easy reinstallation']
        },
        {
          step_number: 2,
          title: 'Tape and protect',
          description: 'Apply painter\'s tape along baseboards, ceiling edges, door frames, and window frames. Lay drop cloths on the floor.',
          estimated_time: '45 minutes',
          tips: ['Press tape firmly to prevent paint bleeding', 'Use plastic drop cloths for better protection than canvas']
        },
        {
          step_number: 3,
          title: 'Apply primer',
          description: 'If painting over dark colors or bare drywall, apply one coat of primer. Let dry completely (2-4 hours).',
          estimated_time: '1 hour + drying',
          tips: ['Primer improves paint adhesion and coverage', 'Use tinted primer for dark colors']
        },
        {
          step_number: 4,
          title: 'Cut in edges',
          description: 'Using a brush, carefully paint a 2-3 inch border along all edges, corners, and around fixtures. This is called "cutting in".',
          estimated_time: '45 minutes',
          tips: ['Work in 3-4 foot sections', 'Maintain a wet edge to avoid lap marks']
        },
        {
          step_number: 5,
          title: 'Roll the walls',
          description: 'Use a roller to apply paint in a W pattern, then fill in. Work in 4x4 foot sections, maintaining a wet edge between sections.',
          estimated_time: '2 hours',
          tips: ['Don\'t overload the roller', 'Two thin coats are better than one thick coat']
        },
        {
          step_number: 6,
          title: 'Apply second coat',
          description: 'Wait 2-4 hours for first coat to dry. Apply second coat using the same technique. Remove tape while paint is still slightly wet.',
          estimated_time: '2 hours',
          tips: ['Peel tape at 45-degree angle for clean lines', 'Wait 24 hours before replacing outlet covers']
        }
      ];
    } else if (isElectrical) {
      difficulty = 'hard';
      timeEstimate = '1-2 hours';
      professionalTimeEstimate = '1 hour';
      materialCost = 45;
      professionalCost = '$100-$200';
      materials = [
        { name: 'Light Fixture', quantity: '1', estimated_cost: 35, where_to_buy: 'Home Depot, Lowes' },
        { name: 'Wire Nuts', quantity: '1 pack', estimated_cost: 5, where_to_buy: 'Hardware store' },
        { name: 'Voltage Tester', quantity: '1', estimated_cost: 10, where_to_buy: 'Home Depot' },
        { name: 'Screwdriver Set', quantity: '1', estimated_cost: 15, where_to_buy: 'Hardware store' }
      ];
      steps = [
        {
          step_number: 1,
          title: 'Turn off power at breaker',
          description: 'Locate your electrical panel and turn off the circuit breaker for the light. Use a voltage tester to confirm power is off.',
          estimated_time: '5 minutes',
          tips: ['Always double-check with a voltage tester', 'Label the breaker so you know which one it is']
        },
        {
          step_number: 2,
          title: 'Remove old fixture',
          description: 'Unscrew and carefully remove the old light fixture. Disconnect the wires by unscrewing the wire nuts.',
          estimated_time: '15 minutes',
          tips: ['Take a photo of wire connections before disconnecting', 'Have someone hold the fixture if it\'s heavy']
        },
        {
          step_number: 3,
          title: 'Install mounting bracket',
          description: 'Attach the new mounting bracket to the electrical box using the provided screws. Make sure it\'s secure.',
          estimated_time: '10 minutes',
          tips: ['The bracket must be flush against the ceiling', 'Check that the electrical box is rated for the fixture weight']
        },
        {
          step_number: 4,
          title: 'Connect wires',
          description: 'Connect black to black (hot), white to white (neutral), and green/bare to ground. Secure each connection with wire nuts.',
          estimated_time: '15 minutes',
          tips: ['Twist wires clockwise before adding wire nut', 'Gently tug each wire to ensure solid connection']
        },
        {
          step_number: 5,
          title: 'Attach fixture',
          description: 'Carefully tuck wires into the electrical box. Attach the fixture to the mounting bracket using provided hardware.',
          estimated_time: '10 minutes',
          tips: ['Don\'t pinch any wires', 'Make sure the fixture sits flush']
        },
        {
          step_number: 6,
          title: 'Test and finish',
          description: 'Turn the breaker back on and test the light. Install bulbs and any decorative elements.',
          estimated_time: '10 minutes',
          tips: ['Use LED bulbs for energy efficiency', 'If light doesn\'t work, turn off breaker and recheck connections']
        }
      ];
    } else {
      // Generic task
      difficulty = 'medium';
      timeEstimate = '2-4 hours';
      professionalTimeEstimate = '1-2 hours';
      materialCost = 50;
      professionalCost = '$100-$200';
      materials = [
        { name: 'Main Material', quantity: '1-2 units', estimated_cost: 30, where_to_buy: 'Home Depot, Lowes' },
        { name: 'Tools Set', quantity: '1', estimated_cost: 20, where_to_buy: 'Hardware store' }
      ];
      steps = [
        {
          step_number: 1,
          title: 'Prepare work area',
          description: 'Clear the area and gather all necessary materials and tools.',
          estimated_time: '20 minutes',
          tips: ['Work in a well-ventilated area', 'Have all tools within reach']
        },
        {
          step_number: 2,
          title: 'Begin task',
          description: 'Follow the specific instructions for your task. Take your time and work carefully.',
          estimated_time: '1-2 hours',
          tips: ['Read all instructions first', 'Don\'t rush - quality over speed']
        },
        {
          step_number: 3,
          title: 'Complete and clean up',
          description: 'Finish the task, test results, and clean up your work area thoroughly.',
          estimated_time: '30 minutes',
          tips: ['Dispose of materials properly', 'Store tools back in their place']
        }
      ];
    }

    return {
      difficulty_level: difficulty,
      time_estimate: timeEstimate,
      professional_time_estimate: professionalTimeEstimate,
      total_material_cost: materialCost,
      professional_cost_estimate: professionalCost,
      steps,
      materials
    };
  }
};