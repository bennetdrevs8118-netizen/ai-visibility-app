'use client';

import { useState } from 'react';
import { useAuth } from '../lib/auth-context';

export default function HomePage() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const { user } = useAuth();

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    
    setLoading(true);
    setResult('');

    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: url,
          customerName: user?.name || 'Schnellanalyse',
          customerCompany: user?.company || 'Direkte Analyse'
        }),
      });

      const data = await res.json();
      
      if (data?.resultText) {
        setResult(data.resultText);
      } else {
        setResult('⚠️ Keine Analyse empfangen.');
      }
    } catch (error) {
      console.error('Fehler bei der Analyse:', error);
      setResult('❌ Fehler bei der Analyse.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>🚀</span>
          <span>KI-Sichtbarkeitsanalyse</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Optimieren Sie Ihre Website für{' '}
          <span className="text-gradient">KI-Algorithmen</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Professionelle Analyse und Optimierung Ihrer Website für maximale Sichtbarkeit in KI-gestützten Suchmaschinen und Assistenten.
        </p>
      </div>

      {/* Analysis Form */}
      <div className="card p-8 mb-12 max-w-4xl mx-auto animate-fade-in-up">
        <div className="text-center mb-8">
          <h3 className="text-3xl font-bold text-gray-900 mb-4">Schnellanalyse starten</h3>
          <p className="text-gray-600">Geben Sie Ihre Website-URL ein und erhalten Sie sofort eine detaillierte KI-Sichtbarkeitsanalyse</p>
          <div className="mt-6">
            <a
              href="/pricing"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              🚀 Vollversion starten
            </a>
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Website-URL
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAnalyze()}
              placeholder="https://example.com"
              className="input-modern"
            />
          </div>
          <button
            onClick={handleAnalyze}
            disabled={!url.trim() || loading}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-200 ${
              !url.trim() || loading
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'btn-primary'
            }`}
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Analysiere...</span>
              </div>
            ) : (
              'Analyse starten'
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <div className="card p-8 mb-12 max-w-6xl mx-auto animate-fade-in-up">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Analyse-Ergebnisse</h3>
            <div className="w-16 h-1 bg-gradient-to-r from-blue-600 to-purple-600 mx-auto rounded-full"></div>
          </div>
          <div className="bg-gray-50 rounded-2xl p-8">
            <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono leading-relaxed">
              {result}
            </pre>
          </div>
        </div>
      )}

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
        <div className="card p-8 text-center card-hover">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">🤖</span>
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-4">KI-Analyse</h4>
          <p className="text-gray-600 leading-relaxed">
            Professionelle Analyse Ihrer Website für KI-Sichtbarkeit mit detaillierten Insights und Empfehlungen.
          </p>
        </div>
        
        <div className="card p-8 text-center card-hover">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">📈</span>
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-4">Optimierung</h4>
          <p className="text-gray-600 leading-relaxed">
            Konkrete Verbesserungsvorschläge für bessere Sichtbarkeit in KI-gestützten Suchmaschinen.
          </p>
        </div>
        
        <div className="card p-8 text-center card-hover">
          <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl">📊</span>
          </div>
          <h4 className="text-xl font-bold text-gray-900 mb-4">Monitoring</h4>
          <p className="text-gray-600 leading-relaxed">
            Kontinuierliche Überwachung der KI-Sichtbarkeit über Zeit mit detaillierten Reports.
          </p>
        </div>
      </div>

      {/* Stats Section */}
      <div className="mt-20">
        <div className="card p-8">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-900 mb-4">Warum KI-Sichtbarkeit?</h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Mit der zunehmenden Verbreitung von KI-gestützten Suchmaschinen und Assistenten wird die Optimierung für KI-Algorithmen immer wichtiger.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">85%</div>
              <div className="text-sm text-gray-600">Steigerung der Sichtbarkeit</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">3x</div>
              <div className="text-sm text-gray-600">Mehr organischer Traffic</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">60%</div>
              <div className="text-sm text-gray-600">Bessere Conversion Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gradient mb-2">24/7</div>
              <div className="text-sm text-gray-600">Kontinuierliches Monitoring</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 