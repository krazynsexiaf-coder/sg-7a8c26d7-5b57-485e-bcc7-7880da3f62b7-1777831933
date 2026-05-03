import jsPDF from 'jspdf';
import type { Task, TaskGuide } from '@/types';

export const generateGuidePDF = (task: Task, guide: TaskGuide) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - (margin * 2);
  let yPosition = margin;

  // Helper function to add new page if needed
  const checkPageBreak = (spaceNeeded: number) => {
    if (yPosition + spaceNeeded > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // Helper function to wrap text
  const addWrappedText = (text: string, fontSize: number, maxWidth: number) => {
    doc.setFontSize(fontSize);
    const lines = doc.splitTextToSize(text, maxWidth);
    lines.forEach((line: string) => {
      checkPageBreak(fontSize / 2);
      doc.text(line, margin, yPosition);
      yPosition += fontSize / 2;
    });
  };

  // Header - ChooSolv branding
  doc.setFillColor(66, 153, 225); // Primary blue
  doc.rect(0, 0, pageWidth, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('ChooSolv', margin, 20);
  doc.setFontSize(10);
  doc.text('AI-Generated Repair Guide', pageWidth - margin - 60, 20);
  
  yPosition = 45;
  doc.setTextColor(0, 0, 0);

  // Task Title
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  addWrappedText(task.title, 20, contentWidth);
  yPosition += 5;

  // Task Description
  if (task.description) {
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    addWrappedText(task.description, 12, contentWidth);
    yPosition += 10;
  }

  // Summary Section
  checkPageBreak(40);
  doc.setFillColor(240, 240, 240);
  doc.roundedRect(margin, yPosition, contentWidth, 35, 3, 3, 'F');
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Difficulty:', margin + 5, yPosition + 10);
  doc.setFont('helvetica', 'normal');
  doc.text(guide.difficulty_level.charAt(0).toUpperCase() + guide.difficulty_level.slice(1), margin + 35, yPosition + 10);
  
  doc.setFont('helvetica', 'bold');
  doc.text('DIY Time:', margin + 5, yPosition + 20);
  doc.setFont('helvetica', 'normal');
  doc.text(guide.time_estimate, margin + 35, yPosition + 20);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Materials Cost:', margin + 5, yPosition + 30);
  doc.setFont('helvetica', 'normal');
  doc.text(`$${guide.total_material_cost}`, margin + 45, yPosition + 30);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Professional Cost:', margin + 100, yPosition + 10);
  doc.setFont('helvetica', 'normal');
  doc.text(guide.professional_cost_estimate, margin + 160, yPosition + 10);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Professional Time:', margin + 100, yPosition + 20);
  doc.setFont('helvetica', 'normal');
  doc.text(guide.professional_time_estimate, margin + 160, yPosition + 20);
  
  yPosition += 45;

  // Materials Section
  checkPageBreak(30);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(66, 153, 225);
  doc.text('Materials Needed', margin, yPosition);
  yPosition += 10;
  doc.setTextColor(0, 0, 0);

  guide.materials.forEach((material, index) => {
    checkPageBreak(25);
    
    // Material number
    doc.setFillColor(66, 153, 225);
    doc.circle(margin + 3, yPosition - 2, 3, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.text((index + 1).toString(), margin + 2, yPosition);
    doc.setTextColor(0, 0, 0);
    
    // Material details
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text(material.name, margin + 10, yPosition);
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    yPosition += 5;
    doc.text(`Quantity: ${material.quantity}`, margin + 10, yPosition);
    
    yPosition += 5;
    doc.text(`Cost: $${material.estimated_cost}`, margin + 10, yPosition);
    
    if (material.where_to_buy) {
      yPosition += 5;
      doc.setTextColor(66, 153, 225);
      doc.text(`Where to buy: ${material.where_to_buy}`, margin + 10, yPosition);
      doc.setTextColor(0, 0, 0);
    }
    
    yPosition += 8;
  });

  yPosition += 5;

  // Steps Section
  checkPageBreak(30);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(66, 153, 225);
  doc.text('Step-by-Step Instructions', margin, yPosition);
  yPosition += 10;
  doc.setTextColor(0, 0, 0);

  guide.steps.forEach((step) => {
    checkPageBreak(40);
    
    // Step number circle
    doc.setFillColor(66, 153, 225);
    doc.circle(margin + 4, yPosition - 2, 4, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(step.step_number.toString(), margin + 2.5, yPosition);
    doc.setTextColor(0, 0, 0);
    
    // Step title
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    const titleLines = doc.splitTextToSize(step.title, contentWidth - 15);
    titleLines.forEach((line: string, idx: number) => {
      doc.text(line, margin + 12, yPosition + (idx * 5));
    });
    yPosition += titleLines.length * 5 + 2;
    
    // Step description
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const descLines = doc.splitTextToSize(step.description, contentWidth - 15);
    descLines.forEach((line: string) => {
      checkPageBreak(5);
      doc.text(line, margin + 12, yPosition);
      yPosition += 5;
    });
    
    // Estimated time
    yPosition += 2;
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.text(`⏱ ${step.estimated_time}`, margin + 12, yPosition);
    doc.setTextColor(0, 0, 0);
    yPosition += 5;
    
    // Tips
    if (step.tips && step.tips.length > 0) {
      yPosition += 2;
      doc.setFillColor(255, 250, 230);
      const tipsHeight = step.tips.length * 5 + 8;
      checkPageBreak(tipsHeight);
      doc.roundedRect(margin + 12, yPosition - 3, contentWidth - 15, tipsHeight, 2, 2, 'F');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text('💡 Tips:', margin + 15, yPosition + 2);
      yPosition += 6;
      
      doc.setFont('helvetica', 'normal');
      step.tips.forEach((tip) => {
        const tipLines = doc.splitTextToSize(`• ${tip}`, contentWidth - 25);
        tipLines.forEach((line: string) => {
          doc.text(line, margin + 15, yPosition);
          yPosition += 4;
        });
      });
      
      yPosition += 3;
    }
    
    yPosition += 8;
  });

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Generated by ChooSolv • ${new Date().toLocaleDateString()} • Page ${i} of ${totalPages}`,
      pageWidth / 2,
      pageHeight - 10,
      { align: 'center' }
    );
  }

  // Generate filename
  const filename = `ChooSolv-${task.title.replace(/[^a-z0-9]/gi, '-').toLowerCase()}.pdf`;
  
  // Download the PDF
  doc.save(filename);
};