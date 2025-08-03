import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

// Claude configuration
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || 'your-api-key-here';

const anthropic = new Anthropic({
  apiKey: ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      message, 
      analysisContext, 
      customerName, 
      website, 
      action = 'general' 
    } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Build context-aware prompt based on action
    let systemPrompt = `Du bist ein KI-Experte für KI-Sichtbarkeit und Website-Optimierung. 
    
Deine Aufgabe ist es, Kunden dabei zu helfen, ihre Website für KI-Algorithmen zu optimieren. 
Antworte IMMER auf Deutsch und sei hilfsbereit, professionell und verständlich.

WICHTIG: Strukturiere deine Antworten IMMER übersichtlich mit:
- Klare Überschriften (##)
- Aufzählungspunkte (-)
- Nummerierte Listen (1., 2., 3.)
- Hervorhebungen (**wichtig**)
- Emojis für bessere Übersichtlichkeit
- Abschnitte mit Trennlinien (---)

Mache deine Antwort leicht lesbar und professionell.`;

    if (analysisContext) {
      systemPrompt += `\n\nKONTEXT - Vorherige Analyse für ${customerName || 'den Kunden'} (${website || 'Website'}):
${analysisContext}`;
    }

    // Add action-specific instructions
    switch (action) {
      case 'ki_verbesserungspunkte':
        systemPrompt += `\n\n## 🎯 STRUKTURIERE DEINE ANTWORT SO:

### 📊 **EXECUTIVE SUMMARY**
- Kurze Zusammenfassung der wichtigsten Punkte

### 🔍 **HAUPTPROBLEME IDENTIFIZIERT**
1. Problem 1
2. Problem 2
3. Problem 3

### ✅ **KONKRETE VERBESSERUNGSVORSCHLÄGE**
#### **Priorität 1 (Sofort umsetzen)**
- Maßnahme 1
- Maßnahme 2

#### **Priorität 2 (Nächste 30 Tage)**
- Maßnahme 1
- Maßnahme 2

### 💡 **PRAKTISCHE UMSETZUNG**
- Schritt-für-Schritt Anleitung
- Tools & Ressourcen

### 📈 **ERWARTETE AUSWIRKUNGEN**
- Konkrete Verbesserungen
- Zeitrahmen`;
        break;
      
      case 'ki_algorithmen_optimierung':
        systemPrompt += `\n\n## 🤖 STRUKTURIERE DEINE ANTWORT SO:

### 🧠 **WIE KI-ALGORITHMEN FUNKTIONIEREN**
- Erklärung der Grundprinzipien
- Was KI-Algorithmen suchen

### 🎯 **OPTIMIERUNGSSTRATEGIEN**
1. **Technische Optimierung**
2. **Inhaltsoptimierung**
3. **Struktur-Optimierung**

### 💻 **KONKRETE UMSETZUNG**
- Code-Beispiele
- Tools & Plugins
- Schritt-für-Schritt Anleitung`;
        break;
      
      case 'ki_optimierte_inhalte':
        systemPrompt += `\n\n## ✍️ STRUKTURIERE DEINE ANTWORT SO:

### 📝 **INHALTSSTRATEGIE**
- Was KI-Algorithmen bevorzugen
- Best Practices für Content

### 🎨 **KONKRETE BEISPIELE**
#### **Meta-Tags**
- Beispiel 1
- Beispiel 2

#### **Strukturierte Daten**
- Schema.org Beispiele
- JSON-LD Code

### 📋 **CHECKLISTE**
- Punkt 1
- Punkt 2
- Punkt 3`;
        break;
      
      case 'voice_search_optimierung':
        systemPrompt += `\n\n## 🎤 STRUKTURIERE DEINE ANTWORT SO:

### 🗣️ **VOICE SEARCH GRUNDLAGEN**
- Wie Voice Search funktioniert
- Unterschiede zu Text-Suche

### 🎯 **OPTIMIERUNGSSTRATEGIEN**
1. **Lokale Optimierung**
2. **Fragen-basierte Inhalte**
3. **Natürliche Sprache**

### 📱 **UMSETZUNG**
- Konkrete Maßnahmen
- Tools & Plugins
- Beispiele`;
        break;
      
      case 'technische_ki_optimierung':
        systemPrompt += `\n\n## ⚙️ STRUKTURIERE DEINE ANTWORT SO:

### 🔧 **TECHNISCHE GRUNDLAGEN**
- Schema.org
- JSON-LD
- Microdata

### 💻 **IMPLEMENTIERUNG**
#### **Schema.org Markup**
- Code-Beispiele
- Validierung

#### **Performance**
- Ladezeiten
- Core Web Vitals

### 🛠️ **TOOLS & RESSOURCEN**
- Validierungs-Tools
- Testing-Tools
- Monitoring`;
        break;
      
      default:
        systemPrompt += `\n\n## 📋 STRUKTURIERE DEINE ANTWORT SO:

### 🎯 **HAUPTPUNKTE**
1. Punkt 1
2. Punkt 2
3. Punkt 3

### 💡 **NÄCHSTE SCHRITTE**
- Schritt 1
- Schritt 2
- Schritt 3

### 📚 **WEITERE RESSOURCEN**
- Ressource 1
- Ressource 2`;
    }

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: message
        }
      ]
    });

    return NextResponse.json({
      response: response.content[0].text,
      usage: {
        input_tokens: response.usage.input_tokens,
        output_tokens: response.usage.output_tokens
      }
    });

  } catch (error) {
    console.error('Claude API error:', error);
    
    // Fallback response if Claude is not available
    return NextResponse.json({
      response: `Entschuldigung, ich kann momentan nicht antworten. Bitte versuche es später erneut oder kontaktiere den Support.`,
      error: 'Claude API not available',
      fallback: true
    }, { status: 500 });
  }
} 