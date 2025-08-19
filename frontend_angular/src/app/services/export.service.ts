import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { saveAs } from 'file-saver';
import { Skill } from '../core/models';

@Injectable({
  providedIn: 'root'
})
export class ExportService {

  constructor() { }

  exportSkillsToPDF(skills: Skill[], title: string = 'Skills Report'): void {
    const pdf = new jsPDF();
    
    // Add title
    pdf.setFontSize(20);
    pdf.text(title, 20, 30);
    
    // Add export date
    pdf.setFontSize(10);
    pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 40);
    
    // Prepare data for table
    const tableData = skills.map((skill, index) => [
      index + 1,
      skill.name,
      skill.description || 'N/A',
      this.getSkillCategory(skill),
      this.getSimulatedSkillLevel(skill).toString(),
      skill.CreatedAt ? new Date(skill.CreatedAt).toLocaleDateString() : 'N/A'
    ]);

    // Add table
    autoTable(pdf, {
      head: [['#', 'Name', 'Description', 'Category', 'Level', 'Created']],
      body: tableData,
      startY: 50,
      styles: {
        fontSize: 8,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: 255,
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252]
      },
      columnStyles: {
        0: { cellWidth: 15 }, // #
        1: { cellWidth: 40 }, // Name
        2: { cellWidth: 60 }, // Description
        3: { cellWidth: 25 }, // Category
        4: { cellWidth: 20 }, // Level
        5: { cellWidth: 25 }  // Created
      }
    });

    // Add footer
    const pageCount = pdf.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.text(
        `Page ${i} of ${pageCount}`, 
        pdf.internal.pageSize.getWidth() - 40, 
        pdf.internal.pageSize.getHeight() - 10
      );
    }

    // Save the PDF
    pdf.save(`${title.toLowerCase().replace(/\s+/g, '-')}.pdf`);
  }

  exportSkillsToExcel(skills: Skill[], filename: string = 'skills-export'): void {
    // Create Excel-compatible XML format (safe alternative to XLSX)
    const excelData = this.generateExcelXML(skills);
    const blob = new Blob([excelData], { 
      type: 'application/vnd.ms-excel;charset=utf-8' 
    });
    saveAs(blob, `${filename}.xls`);
  }

  exportSkillsToCSV(skills: Skill[], filename: string = 'skills-export'): void {
    const csvData = this.generateCSV(skills);
    const blob = new Blob([csvData], { 
      type: 'text/csv;charset=utf-8;' 
    });
    saveAs(blob, `${filename}.csv`);
  }

  private generateCSV(skills: Skill[]): string {
    const headers = ['#', 'Name', 'Description', 'Category', 'Level', 'Created Date'];
    const csvRows: string[] = [];
    
    // Add headers
    csvRows.push(headers.map(header => this.escapeCsvField(header)).join(','));
    
    // Add data rows
    skills.forEach((skill, index) => {
      const row = [
        (index + 1).toString(),
        this.escapeCsvField(skill.name),
        this.escapeCsvField(skill.description || 'N/A'),
        this.escapeCsvField(this.getCategoryDisplayName(this.getSkillCategory(skill))),
        this.getSimulatedSkillLevel(skill).toString(),
        this.escapeCsvField(skill.CreatedAt ? new Date(skill.CreatedAt).toLocaleDateString() : 'N/A')
      ];
      csvRows.push(row.join(','));
    });
    
    return csvRows.join('\n');
  }

  private generateExcelXML(skills: Skill[]): string {
    const xmlHeader = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <DocumentProperties xmlns="urn:schemas-microsoft-com:office:office">
  <Title>Skills Export</Title>
  <Created>${new Date().toISOString()}</Created>
 </DocumentProperties>
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1"/>
   <Interior ss:Color="#3B82F6" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Skills">
  <Table>`;

    // Header row
    const headerRow = `
   <Row>
    <Cell ss:StyleID="Header"><Data ss:Type="String">#</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Name</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Description</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Category</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Level</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Created Date</Data></Cell>
   </Row>`;

    // Data rows
    const dataRows = skills.map((skill, index) => `
   <Row>
    <Cell><Data ss:Type="Number">${index + 1}</Data></Cell>
    <Cell><Data ss:Type="String">${this.escapeXml(skill.name)}</Data></Cell>
    <Cell><Data ss:Type="String">${this.escapeXml(skill.description || 'N/A')}</Data></Cell>
    <Cell><Data ss:Type="String">${this.escapeXml(this.getCategoryDisplayName(this.getSkillCategory(skill)))}</Data></Cell>
    <Cell><Data ss:Type="Number">${this.getSimulatedSkillLevel(skill)}</Data></Cell>
    <Cell><Data ss:Type="String">${this.escapeXml(skill.CreatedAt ? new Date(skill.CreatedAt).toLocaleDateString() : 'N/A')}</Data></Cell>
   </Row>`).join('');

    // Summary worksheet
    const summaryData = this.generateSummaryData(skills);
    const summaryRows = summaryData.map(item => `
   <Row>
    <Cell><Data ss:Type="String">${this.escapeXml(item.Metric)}</Data></Cell>
    <Cell><Data ss:Type="String">${this.escapeXml(item.Value.toString())}</Data></Cell>
   </Row>`).join('');

    const xmlFooter = `
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Summary">
  <Table>
   <Row>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Metric</Data></Cell>
    <Cell ss:StyleID="Header"><Data ss:Type="String">Value</Data></Cell>
   </Row>${summaryRows}
  </Table>
 </Worksheet>
</Workbook>`;

    return xmlHeader + headerRow + dataRows + xmlFooter;
  }

  private escapeCsvField(field: string): string {
    if (field.includes(',') || field.includes('"') || field.includes('\n')) {
      return `"${field.replace(/"/g, '""')}"`;
    }
    return field;
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private generateSummaryData(skills: Skill[]): any[] {
    const categories = this.getCategoryStats(skills);
    const levels = this.getLevelStats(skills);
    
    const summaryData = [
      { 'Metric': 'Total Skills', 'Value': skills.length },
      { 'Metric': '', 'Value': '' }, // Empty row
      { 'Metric': 'Skills by Category', 'Value': '' },
      ...Object.entries(categories).map(([category, count]) => ({
        'Metric': `  ${category}`,
        'Value': count
      })),
      { 'Metric': '', 'Value': '' }, // Empty row
      { 'Metric': 'Skills by Level', 'Value': '' },
      ...Object.entries(levels).map(([level, count]) => ({
        'Metric': `  Level ${level}`,
        'Value': count
      }))
    ];

    return summaryData;
  }

  private getCategoryStats(skills: Skill[]): { [key: string]: number } {
    const categories: { [key: string]: number } = {};
    
    skills.forEach(skill => {
      const category = this.getSkillCategory(skill);
      const displayCategory = this.getCategoryDisplayName(category);
      categories[displayCategory] = (categories[displayCategory] || 0) + 1;
    });

    return categories;
  }

  private getLevelStats(skills: Skill[]): { [key: string]: number } {
    const levels: { [key: string]: number } = {};
    
    skills.forEach(skill => {
      const level = this.getSimulatedSkillLevel(skill).toString();
      levels[level] = (levels[level] || 0) + 1;
    });

    return levels;
  }

  private getSkillCategory(skill: Skill): string {
    if (!skill.name && !skill.description) return 'other';
    
    const text = `${skill.name} ${skill.description || ''}`.toLowerCase();
    
    // Programming & Development
    if (text.match(/\b(javascript|typescript|python|java|c\+\+|c#|php|ruby|go|rust|kotlin|swift|react|angular|vue|node|html|css|sql|database|api|backend|frontend|fullstack|web development|mobile development|software|programming|coding|algorithm|data structure)\b/)) {
      return 'programming';
    }
    
    // Design & UI/UX
    if (text.match(/\b(design|ui|ux|user interface|user experience|figma|sketch|adobe|photoshop|illustrator|wireframe|prototype|visual|graphic|layout|typography|color|branding)\b/)) {
      return 'design';
    }
    
    // Management & Leadership
    if (text.match(/\b(management|leadership|team lead|project manager|scrum master|agile|kanban|coaching|mentoring|strategy|planning|organization|coordination)\b/)) {
      return 'management';
    }
    
    // Communication & Soft Skills
    if (text.match(/\b(communication|presentation|public speaking|writing|documentation|collaboration|teamwork|negotiation|customer service|sales|marketing)\b/)) {
      return 'communication';
    }
    
    // Analysis & Data
    if (text.match(/\b(analysis|analytics|data|statistics|research|reporting|business intelligence|excel|power bi|tableau|sql|database|metrics|kpi)\b/)) {
      return 'analysis';
    }
    
    // Technical & Tools
    if (text.match(/\b(technical|tool|software|system|infrastructure|cloud|aws|azure|docker|kubernetes|devops|ci\/cd|testing|qa|security|network)\b/)) {
      return 'technical';
    }
    
    return 'other';
  }

  private getCategoryDisplayName(category: string): string {
    const categoryMap: { [key: string]: string } = {
      'programming': 'Programming',
      'design': 'Design',
      'management': 'Management',
      'communication': 'Communication',
      'analysis': 'Analysis',
      'technical': 'Technical',
      'other': 'Other'
    };
    
    return categoryMap[category] || 'Other';
  }

  private getSimulatedSkillLevel(skill: Skill): number {
    // Simulate skill level based on name complexity and description length
    let level = 1;
    
    const name = skill.name?.toLowerCase() || '';
    const description = skill.description?.toLowerCase() || '';
    
    // Base level on name complexity
    if (name.includes('senior') || name.includes('expert') || name.includes('lead') || name.includes('architect')) {
      level = 5;
    } else if (name.includes('advanced') || name.includes('specialist')) {
      level = 4;
    } else if (name.includes('intermediate') || name.includes('experienced')) {
      level = 3;
    } else if (name.includes('junior') || name.includes('basic') || name.includes('beginner')) {
      level = 2;
    } else {
      // Calculate based on description length and complexity
      const descLength = description.length;
      const complexTerms = ['architecture', 'framework', 'methodology', 'optimization', 'integration', 'scalability'];
      const complexTermCount = complexTerms.filter(term => description.includes(term)).length;
      
      if (descLength > 200 || complexTermCount >= 3) {
        level = 5;
      } else if (descLength > 100 || complexTermCount >= 2) {
        level = 4;
      } else if (descLength > 50 || complexTermCount >= 1) {
        level = 3;
      } else if (descLength > 20) {
        level = 2;
      }
    }
    
    return Math.min(5, Math.max(1, level));
  }
}
