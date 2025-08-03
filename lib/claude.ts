// Claude AI helper functions

export interface ClaudeRequest {
  message: string;
  analysisContext?: string;
  customerName?: string;
  website?: string;
  action?: 'general' | 'ki_verbesserungspunkte' | 'ki_algorithmen_optimierung' | 'ki_optimierte_inhalte' | 'voice_search_optimierung' | 'technische_ki_optimierung';
}

export interface ClaudeResponse {
  response: string;
  usage?: {
    input_tokens: number;
    output_tokens: number;
  };
  error?: string;
  fallback?: boolean;
}

export async function sendMessageToClaude(request: ClaudeRequest): Promise<ClaudeResponse> {
  try {
    const response = await fetch('/api/claude', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error calling Claude API:', error);
    return {
      response: 'Entschuldigung, ich kann momentan nicht antworten. Bitte versuche es später erneut.',
      error: error instanceof Error ? error.message : 'Unknown error',
      fallback: true
    };
  }
}

// Predefined prompts for quick actions
export const QUICK_ACTIONS = {
  ki_verbesserungspunkte: {
    title: 'KI-Verbesserungspunkte',
    prompt: 'Identifiziere die wichtigsten KI-Verbesserungspunkte aus der Analyse und gib konkrete, umsetzbare Empfehlungen mit Prioritäten.'
  },
  ki_algorithmen_optimierung: {
    title: 'KI-Algorithmen Optimierung',
    prompt: 'Erkläre, wie KI-Algorithmen funktionieren und wie die Website dafür optimiert werden kann. Gib technische, aber verständliche Erklärungen.'
  },
  ki_optimierte_inhalte: {
    title: 'KI-optimierte Inhalte',
    prompt: 'Erstelle Vorschläge für KI-optimierte Inhalte. Gib konkrete Beispiele für Texte, Meta-Tags und Strukturen.'
  },
  voice_search_optimierung: {
    title: 'Voice Search Optimierung',
    prompt: 'Optimiere für Voice Search und Sprachassistenten. Erkläre, wie Inhalte für gesprochene Suchanfragen angepasst werden können.'
  },
  technische_ki_optimierung: {
    title: 'Technische KI-Optimierung',
    prompt: 'Erkläre die technischen Aspekte der KI-Optimierung. Gehe auf Schema.org, JSON-LD und technische SEO für KI ein.'
  }
}; 