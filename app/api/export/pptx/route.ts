import { NextRequest, NextResponse } from 'next/server';
import PptxGenJS from 'pptxgenjs';

export async function POST(request: NextRequest) {
  try {
    const { analysisContent, customerName, website, historyItem } = await request.json();
    
    if (!analysisContent) {
      return NextResponse.json({ error: 'Keine Analyse-Daten gefunden' }, { status: 400 });
    }

    // Create new presentation
    const pptx = new PptxGenJS();
    
    // Set presentation properties
    pptx.author = 'KI-Sichtbarkeitsanalyse Tool';
    pptx.company = 'KI-Sichtbarkeitsanalyse';
    pptx.title = 'KI-Sichtbarkeitsanalyse Bericht';
    pptx.subject = 'KI-Sichtbarkeitsanalyse für Website';

    // Get customer info
    const customer = customerName || 'Schnellanalyse';
    const siteUrl = website || 'N/A';
    const date = historyItem ? new Date(historyItem.date) : new Date();

    // Slide 1: Title Slide
    const slide1 = pptx.addSlide();
    slide1.background = { color: '1F2937' }; // Gray-900
    
    slide1.addText('KI-Sichtbarkeitsanalyse', {
      x: 1, y: 1.5, w: 8, h: 1.5,
      fontSize: 36,
      color: 'FFFFFF',
      bold: true,
      align: 'center'
    });
    
    slide1.addText(customer, {
      x: 1, y: 3, w: 8, h: 0.8,
      fontSize: 24,
      color: 'FFFFFF',
      align: 'center'
    });
    
    slide1.addText(siteUrl, {
      x: 1, y: 3.8, w: 8, h: 0.5,
      fontSize: 16,
      color: '9CA3AF',
      align: 'center'
    });
    
    slide1.addText(date.toLocaleDateString('de-DE'), {
      x: 1, y: 4.5, w: 8, h: 0.5,
      fontSize: 14,
      color: '9CA3AF',
      align: 'center'
    });

    // Slide 2: Executive Summary
    const slide2 = pptx.addSlide();
    slide2.addText('Executive Summary', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    // Extract first paragraph as summary
    const summary = analysisContent.split('\n\n')[0] || analysisContent.substring(0, 300);
    slide2.addText(summary, {
      x: 0.5, y: 1.5, w: 9, h: 3,
      fontSize: 14,
      color: '374151',
      lineSpacing: 1.2
    });

    // Slide 3: Hauptverbesserungspunkte
    const slide3 = pptx.addSlide();
    slide3.addText('Hauptverbesserungspunkte', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    // Extract key points
    const keyPoints = analysisContent
      .split('\n')
      .filter(line => line.trim().match(/^[\d\-•*]\s/) || line.includes('Verbesserung') || line.includes('Optimierung'))
      .slice(0, 8)
      .map(line => line.replace(/^[\d\-•*]\s*/, '• '));
    
    if (keyPoints.length > 0) {
      slide3.addText(keyPoints.join('\n'), {
        x: 0.5, y: 1.5, w: 9, h: 3.5,
        fontSize: 16,
        color: '374151',
        lineSpacing: 1.3
      });
    } else {
      const points = analysisContent.split('\n\n').slice(1, 5).map(p => `• ${p.substring(0, 100)}...`);
      slide3.addText(points.join('\n'), {
        x: 0.5, y: 1.5, w: 9, h: 3.5,
        fontSize: 16,
        color: '374151',
        lineSpacing: 1.3
      });
    }

    // Slide 4: Roadmap & Prioritäten
    const slide4 = pptx.addSlide();
    slide4.addText('Roadmap & Prioritäten', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    const roadmapContent = analysisContent
      .split('\n\n')
      .filter(p => p.toLowerCase().includes('roadmap') || p.toLowerCase().includes('priorität') || p.toLowerCase().includes('schritt'))
      .join('\n\n');
    
    slide4.addText(roadmapContent || 'Prioritäten und Umsetzungsschritte werden basierend auf der Analyse definiert.', {
      x: 0.5, y: 1.5, w: 9, h: 3.5,
      fontSize: 14,
      color: '374151',
      lineSpacing: 1.2
    });

    // Slide 5: Tools & Ressourcen
    const slide5 = pptx.addSlide();
    slide5.addText('Tools & Ressourcen', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    const toolsContent = analysisContent
      .split('\n\n')
      .filter(p => p.toLowerCase().includes('tool') || p.toLowerCase().includes('ressource') || p.toLowerCase().includes('empfehlung'))
      .join('\n\n');
    
    slide5.addText(toolsContent || 'Empfohlene Tools und Ressourcen für die KI-Sichtbarkeitsoptimierung.', {
      x: 0.5, y: 1.5, w: 9, h: 3.5,
      fontSize: 14,
      color: '374151',
      lineSpacing: 1.2
    });

    // Slide 6: ROI & Kosten
    const slide6 = pptx.addSlide();
    slide6.addText('ROI-Prognose & Kosten', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    const roiContent = analysisContent
      .split('\n\n')
      .filter(p => p.toLowerCase().includes('roi') || p.toLowerCase().includes('kosten') || p.toLowerCase().includes('investition'))
      .join('\n\n');
    
    slide6.addText(roiContent || 'ROI-Prognose und Kostenschätzung basierend auf der Analyse.', {
      x: 0.5, y: 1.5, w: 9, h: 3.5,
      fontSize: 14,
      color: '374151',
      lineSpacing: 1.2
    });

    // Slide 7: Nächste Schritte
    const slide7 = pptx.addSlide();
    slide7.addText('Nächste Schritte', {
      x: 0.5, y: 0.5, w: 9, h: 0.8,
      fontSize: 28,
      bold: true,
      color: '1F2937'
    });
    
    slide7.addText([
      '1. Prioritäten definieren',
      '2. Umsetzungsplan erstellen',
      '3. Tools und Ressourcen bereitstellen',
      '4. Monitoring und Tracking einrichten',
      '5. Regelmäßige Überprüfung der Fortschritte'
    ].join('\n'), {
      x: 0.5, y: 1.5, w: 9, h: 3.5,
      fontSize: 16,
      color: '374151',
      lineSpacing: 1.3
    });

    // Generate filename
    const filename = historyItem 
      ? `ki-analyse-${historyItem.customerName}-${new Date(historyItem.date).toISOString().split('T')[0]}.pptx`
      : `ki-analyse-${customer.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.pptx`;

    // Generate presentation as buffer
    const buffer = await pptx.write('nodebuffer');
    
    // Return the file
    return new NextResponse(buffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'Content-Disposition': `attachment; filename="${filename}"`
      }
    });

  } catch (error) {
    console.error('PowerPoint generation error:', error);
    return NextResponse.json({ error: 'Fehler bei der PowerPoint-Generierung' }, { status: 500 });
  }
} 