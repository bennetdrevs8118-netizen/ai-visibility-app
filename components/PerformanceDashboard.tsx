'use client';

import { useState, useEffect } from 'react';

interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  change: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
}

interface PerformanceData {
  date: string;
  score: number;
  traffic: number;
  conversions: number;
  responseTime: number;
}

export default function PerformanceDashboard() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'7d' | '30d' | '90d'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<PerformanceMetric | null>(null);

  // Mock data
  useEffect(() => {
    const mockMetrics: PerformanceMetric[] = [
      {
        id: 'ki-visibility-score',
        name: 'KI-Sichtbarkeits-Score',
        value: 87,
        target: 90,
        unit: '/100',
        trend: 'up',
        change: 12,
        status: 'good'
      },
      {
        id: 'organic-traffic',
        name: 'Organischer Traffic',
        value: 15420,
        target: 15000,
        unit: 'Besucher/Monat',
        trend: 'up',
        change: 8.5,
        status: 'excellent'
      },
      {
        id: 'conversion-rate',
        name: 'Conversion Rate',
        value: 3.2,
        target: 4.0,
        unit: '%',
        trend: 'up',
        change: 0.8,
        status: 'good'
      },
      {
        id: 'page-load-time',
        name: 'Seitenladezeit',
        value: 1.8,
        target: 2.0,
        unit: 'Sekunden',
        trend: 'down',
        change: -0.3,
        status: 'excellent'
      },
      {
        id: 'core-web-vitals',
        name: 'Core Web Vitals',
        value: 92,
        target: 90,
        unit: '/100',
        trend: 'up',
        change: 5,
        status: 'excellent'
      },
      {
        id: 'mobile-usability',
        name: 'Mobile Usability',
        value: 89,
        target: 95,
        unit: '/100',
        trend: 'up',
        change: 3,
        status: 'good'
      }
    ];

    const mockPerformanceData: PerformanceData[] = [
      { date: '2024-01-01', score: 75, traffic: 12000, conversions: 2.8, responseTime: 2.1 },
      { date: '2024-01-08', score: 78, traffic: 12500, conversions: 2.9, responseTime: 2.0 },
      { date: '2024-01-15', score: 82, traffic: 13200, conversions: 3.0, responseTime: 1.9 },
      { date: '2024-01-22', score: 85, traffic: 13800, conversions: 3.1, responseTime: 1.8 },
      { date: '2024-01-29', score: 87, traffic: 14200, conversions: 3.2, responseTime: 1.8 }
    ];

    setMetrics(mockMetrics);
    setPerformanceData(mockPerformanceData);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600';
      case 'good': return 'text-blue-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusBgColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100';
      case 'good': return 'bg-blue-100';
      case 'warning': return 'bg-yellow-100';
      case 'critical': return 'bg-red-100';
      default: return 'bg-gray-100';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↗️';
      case 'down': return '↘️';
      case 'stable': return '→';
      default: return '→';
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const handleViewMetric = (metric: PerformanceMetric) => {
    setSelectedMetric(metric);
  };

  const handleCloseMetric = () => {
    setSelectedMetric(null);
  };

  const handleOptimizeMetric = (metricId: string) => {
    const metric = metrics.find(m => m.id === metricId);
    if (!metric) {
      alert('Metrik nicht gefunden.');
      return;
    }

    const optimizationSteps = [
      {
        id: 1,
        name: 'Content-Optimierung für KI-Algorithmen',
        description: 'Semantische Optimierung, Keyword-Clustering, Content-Struktur',
        duration: '2-4 Stunden',
        impact: 'Hoch'
      },
      {
        id: 2,
        name: 'Technische SEO-Verbesserungen',
        description: 'Meta-Tags, Schema.org, XML-Sitemap, Robots.txt',
        duration: '1-2 Stunden',
        impact: 'Mittel'
      },
      {
        id: 3,
        name: 'Performance-Optimierung',
        description: 'Core Web Vitals, Ladezeiten, Caching, CDN',
        duration: '3-6 Stunden',
        impact: 'Hoch'
      },
      {
        id: 4,
        name: 'Strukturierte Daten implementieren',
        description: 'JSON-LD Markup, Rich Snippets, Knowledge Graph',
        duration: '2-3 Stunden',
        impact: 'Mittel'
      },
      {
        id: 5,
        name: 'Mobile Optimierung',
        description: 'Responsive Design, AMP, Mobile-First Indexing',
        duration: '4-8 Stunden',
        impact: 'Hoch'
      }
    ];

    const optimizationDialog = `
🚀 OPTIMIERUNG FÜR: ${metric.name}
📊 Aktueller Wert: ${metric.value}${metric.unit}
🎯 Zielwert: ${metric.target}${metric.unit}
📈 Trend: ${metric.trend === 'up' ? '↗️ Steigend' : metric.trend === 'down' ? '↘️ Fallend' : '→ Stabil'}

Verfügbare Optimierungsschritte:
${optimizationSteps.map(step => `
${step.id}. ${step.name}
   📝 ${step.description}
   ⏱️ Dauer: ${step.duration}
   🎯 Impact: ${step.impact}
`).join('\n')}

Wählen Sie einen Optimierungsschritt (1-5) oder 'X' zum Abbrechen:
    `.trim();

    const selectedStep = prompt(optimizationDialog);

    if (selectedStep && ['1', '2', '3', '4', '5'].includes(selectedStep)) {
      const step = optimizationSteps.find(s => s.id === parseInt(selectedStep));
      
      // Enhanced optimization confirmation
      const confirmationDialog = `
✅ OPTIMIERUNG BESTÄTIGEN

Metrik: ${metric.name}
Optimierung: ${step?.name}
Dauer: ${step?.duration}
Impact: ${step?.impact}

Möchten Sie diese Optimierung starten?

1. Ja, sofort starten
2. Ja, für später planen
3. Abbrechen

Wählen Sie eine Option (1-3):
      `.trim();

      const confirmation = prompt(confirmationDialog);

      if (confirmation === '1') {
        alert(`🚀 Optimierung "${step?.name}" für ${metric.name} wird sofort gestartet!\n\n⏱️ Geschätzte Dauer: ${step?.duration}\n🎯 Erwarteter Impact: ${step?.impact}\n\nSie erhalten eine Benachrichtigung, sobald die Optimierung abgeschlossen ist.`);
      } else if (confirmation === '2') {
        const scheduleDialog = `
📅 OPTIMIERUNG PLANEN

Wann soll die Optimierung durchgeführt werden?

1. Heute Abend (20:00 - 22:00)
2. Morgen Vormittag (09:00 - 11:00)
3. Morgen Nachmittag (14:00 - 16:00)
4. Übermorgen (flexibel)

Wählen Sie einen Zeitraum (1-4):
        `.trim();
        
        const schedule = prompt(scheduleDialog);
        if (schedule && ['1', '2', '3', '4'].includes(schedule)) {
          const timeSlots = ['Heute Abend (20:00 - 22:00)', 'Morgen Vormittag (09:00 - 11:00)', 'Morgen Nachmittag (14:00 - 16:00)', 'Übermorgen (flexibel)'];
          alert(`📅 Optimierung "${step?.name}" für ${metric.name} wurde geplant!\n\n⏰ Zeitraum: ${timeSlots[parseInt(schedule)-1]}\n\nSie erhalten eine Erinnerung vor Beginn der Optimierung.`);
        }
      }
    }
  };

  const handleExportReport = () => {
    // Create a comprehensive performance report
    const reportContent = `
╔══════════════════════════════════════════════════════════════════════════════╗
║                    🚀 KI-SICHTBARKEITS-PERFORMANCE REPORT                    ║
╚══════════════════════════════════════════════════════════════════════════════╝

📅 REPORT-DETAILS:
   Erstellt am: ${new Date().toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}
   Zeitraum: ${selectedTimeframe === '7d' ? '7 Tage' : selectedTimeframe === '30d' ? '30 Tage' : '90 Tage'}
   Berichts-ID: ${Date.now()}

╔══════════════════════════════════════════════════════════════════════════════╗
║                              📊 ZUSAMMENFASSUNG                              ║
╚══════════════════════════════════════════════════════════════════════════════╝

🎯 KEY PERFORMANCE INDICATORS:
   • Durchschnittsscore: ${averageScore}/100 ${averageScore >= 80 ? '✅' : averageScore >= 60 ? '⚠️' : '❌'}
   • Verbesserungen: ${improvementCount}/${metrics.length} Metriken (${Math.round((improvementCount/metrics.length)*100)}%)
   • Zielerreichung: ${targetAchievement}% ${targetAchievement >= 80 ? '✅' : targetAchievement >= 60 ? '⚠️' : '❌'}
   • Optimierungsbedarf: ${metrics.filter(m => m.status === 'warning' || m.status === 'critical').length} Metriken

╔══════════════════════════════════════════════════════════════════════════════╗
║                           📈 DETAILLIERTE METRIKEN                           ║
╚══════════════════════════════════════════════════════════════════════════════╝

${metrics.map((m, index) => `
${index + 1}. ${m.name.toUpperCase()}
   ┌─────────────────────────────────────────────────────────────────────────┐
   │ Aktueller Wert: ${m.value}${m.unit.padEnd(15)} │ Ziel: ${m.target}${m.unit.padEnd(15)} │
   │ Trend: ${m.trend === 'up' ? '↗️ Steigend' : m.trend === 'down' ? '↘️ Fallend' : '→ Stabil'} │ Änderung: ${m.change > 0 ? '+' : ''}${m.change}%${' '.repeat(10)} │
   │ Status: ${m.status === 'excellent' ? '🏆 Exzellent' : m.status === 'good' ? '✅ Gut' : m.status === 'warning' ? '⚠️ Warnung' : '❌ Kritisch'}${' '.repeat(20)} │
   └─────────────────────────────────────────────────────────────────────────┘
`).join('')}

╔══════════════════════════════════════════════════════════════════════════════╗
║                              🎯 EMPFEHLUNGEN                                 ║
╚══════════════════════════════════════════════════════════════════════════════╝

${metrics.filter(m => m.status === 'warning' || m.status === 'critical').length > 0 ? 
  metrics.filter(m => m.status === 'warning' || m.status === 'critical').map((m, index) => 
    `${index + 1}. ${m.name} benötigt Optimierung
     • Aktueller Wert: ${m.value}${m.unit}
     • Zielwert: ${m.target}${m.unit}
     • Abweichung: ${m.value < m.target ? '-' : '+'}${Math.abs(m.value - m.target)}${m.unit}
     • Priorität: ${m.status === 'critical' ? '🔴 Hoch' : '🟡 Mittel'}`
  ).join('\n\n') : 
  '✅ Alle Metriken sind im grünen Bereich. Keine kritischen Optimierungen erforderlich.'
}

╔══════════════════════════════════════════════════════════════════════════════╗
║                              📋 NÄCHSTE SCHRITTE                             ║
╚══════════════════════════════════════════════════════════════════════════════╝

1. 🔍 Priorisierung der kritischen Metriken
2. 📝 Erstellung eines Optimierungsplans
3. ⚡ Implementierung der wichtigsten Verbesserungen
4. 📊 Regelmäßige Überwachung der Fortschritte
5. 🔄 Kontinuierliche Anpassung der Strategie

╔══════════════════════════════════════════════════════════════════════════════╗
║                              📞 KONTAKT & SUPPORT                            ║
╚══════════════════════════════════════════════════════════════════════════════╝

Bei Fragen zu diesem Report oder für weitere Optimierungsmaßnahmen:
• 📧 E-Mail: support@ai-visibility-app.com
• 🌐 Website: https://ai-visibility-app.com
• 📱 Support: +49 (0) 123 456789

╔══════════════════════════════════════════════════════════════════════════════╗
║                    🚀 Erstellt mit AI Visibility App                        ║
║                    KI-gestützte Sichtbarkeitsanalyse                        ║
╚══════════════════════════════════════════════════════════════════════════════╝
    `.trim();

    // Create and download the report
    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-report-${selectedTimeframe}-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    alert('Performance-Report wurde erfolgreich exportiert!');
  };

  const averageScore = Math.round(metrics.reduce((sum, m) => sum + m.value, 0) / metrics.length);
  const improvementCount = metrics.filter(m => m.trend === 'up').length;
  const targetAchievement = Math.round((metrics.filter(m => m.value >= m.target).length / metrics.length) * 100);

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>🚀</span>
          <span>Performance Dashboard</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Performance{' '}
          <span className="text-gradient">Übersicht</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Überwachen Sie Ihre KI-Sichtbarkeits-Performance und identifizieren Sie Optimierungspotentiale.
        </p>
      </div>

      {/* Timeframe Selector */}
      <div className="card p-6 mb-8">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Zeitraum</h3>
          <div className="flex gap-2">
            {(['7d', '30d', '90d'] as const).map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  selectedTimeframe === timeframe
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {timeframe === '7d' ? '7 Tage' : timeframe === '30d' ? '30 Tage' : '90 Tage'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{averageScore}</div>
          <div className="text-sm text-gray-600">Durchschnittsscore</div>
          <div className="text-xs text-green-600 mt-1">+5 vs. letzter Monat</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{improvementCount}/{metrics.length}</div>
          <div className="text-sm text-gray-600">Verbesserungen</div>
          <div className="text-xs text-green-600 mt-1">Positive Trends</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">{targetAchievement}%</div>
          <div className="text-sm text-gray-600">Zielerreichung</div>
          <div className="text-xs text-purple-600 mt-1">Targets erreicht</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">3</div>
          <div className="text-sm text-gray-600">Optimierungen nötig</div>
          <div className="text-xs text-orange-600 mt-1">Action required</div>
        </div>
      </div>

      {/* Performance Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {metrics.map((metric) => (
          <div key={metric.id} className="card p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{metric.name}</h3>
                <div className="flex items-baseline space-x-2">
                  <span className={`text-3xl font-bold ${getStatusColor(metric.status)}`}>
                    {metric.value}{metric.unit}
                  </span>
                  <span className={`text-sm font-medium ${getTrendColor(metric.trend)}`}>
                    {getTrendIcon(metric.trend)} {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                </div>
              </div>
              <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getStatusBgColor(metric.status)} ${getStatusColor(metric.status)}`}>
                {metric.status === 'excellent' ? 'Exzellent' : 
                 metric.status === 'good' ? 'Gut' :
                 metric.status === 'warning' ? 'Warnung' : 'Kritisch'}
              </span>
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-sm text-gray-600 mb-1">
                <span>Ziel: {metric.target}{metric.unit}</span>
                <span>{Math.round((metric.value / metric.target) * 100)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${getStatusBgColor(metric.status)}`}
                  style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                ></div>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleViewMetric(metric)}
                className="btn-ghost text-sm flex-1"
              >
                Details
              </button>
              {metric.status !== 'excellent' && (
                <button
                  onClick={() => handleOptimizeMetric(metric.id)}
                  className="btn-ghost text-sm flex-1"
                >
                  Optimieren
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Performance Chart */}
      <div className="card p-8 mb-8">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-2xl font-bold text-gray-900">Performance-Verlauf</h3>
          <button
            onClick={handleExportReport}
            className="btn-primary"
          >
            Report exportieren
          </button>
        </div>
        
        <div className="h-64 bg-gray-50 rounded-xl flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-4">📊</div>
            <p className="text-gray-600">Performance-Chart wird geladen...</p>
            <p className="text-sm text-gray-500 mt-2">KI-Sichtbarkeits-Score über Zeit</p>
          </div>
        </div>
      </div>

      {/* Performance Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">🚀 Top-Performer</h3>
          <div className="space-y-3">
            {metrics.filter(m => m.status === 'excellent').map((metric) => (
              <div key={metric.id} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div>
                  <div className="font-medium text-green-900">{metric.name}</div>
                  <div className="text-sm text-green-700">{metric.value}{metric.unit}</div>
                </div>
                <span className="text-green-600">✓</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">⚠️ Verbesserungspotential</h3>
          <div className="space-y-3">
            {metrics.filter(m => m.status !== 'excellent').map((metric) => (
              <div key={metric.id} className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                <div>
                  <div className="font-medium text-yellow-900">{metric.name}</div>
                  <div className="text-sm text-yellow-700">{metric.value}{metric.unit} / {metric.target}{metric.unit}</div>
                </div>
                <button
                  onClick={() => handleOptimizeMetric(metric.id)}
                  className="btn-ghost text-sm"
                >
                  Optimieren
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Metric Details Modal */}
      {selectedMetric && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-bold text-gray-900">{selectedMetric.name}</h3>
                <button
                  onClick={handleCloseMetric}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="card p-6">
                    <div className="text-center">
                      <div className={`text-4xl font-bold mb-2 ${getStatusColor(selectedMetric.status)}`}>
                        {selectedMetric.value}{selectedMetric.unit}
                      </div>
                      <div className="text-sm text-gray-600">Aktueller Wert</div>
                    </div>
                  </div>
                  <div className="card p-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-blue-600 mb-2">
                        {selectedMetric.target}{selectedMetric.unit}
                      </div>
                      <div className="text-sm text-gray-600">Zielwert</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Status</span>
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusBgColor(selectedMetric.status)} ${getStatusColor(selectedMetric.status)}`}>
                      {selectedMetric.status === 'excellent' ? 'Exzellent' : 
                       selectedMetric.status === 'good' ? 'Gut' :
                       selectedMetric.status === 'warning' ? 'Warnung' : 'Kritisch'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Trend</span>
                    <span className={`text-sm font-medium ${getTrendColor(selectedMetric.trend)}`}>
                      {getTrendIcon(selectedMetric.trend)} {selectedMetric.trend === 'up' ? 'Steigend' : selectedMetric.trend === 'down' ? 'Fallend' : 'Stabil'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-700">Veränderung</span>
                    <span className={`text-sm font-medium ${getTrendColor(selectedMetric.trend)}`}>
                      {selectedMetric.change > 0 ? '+' : ''}{selectedMetric.change}%
                    </span>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Empfehlungen</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    {selectedMetric.status === 'excellent' ? (
                      <li>• Weiterhin exzellente Performance beibehalten</li>
                    ) : selectedMetric.status === 'good' ? (
                      <>
                        <li>• Kleinere Optimierungen für bessere Ergebnisse</li>
                        <li>• Regelmäßige Überwachung der Performance</li>
                      </>
                    ) : (
                      <>
                        <li>• Sofortige Optimierungsmaßnahmen erforderlich</li>
                        <li>• Detaillierte Analyse der Schwachstellen</li>
                        <li>• Implementierung von Verbesserungsstrategien</li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    onClick={handleCloseMetric}
                    className="btn-secondary"
                  >
                    Schließen
                  </button>
                  {selectedMetric.status !== 'excellent' && (
                    <button
                      onClick={() => handleOptimizeMetric(selectedMetric.id)}
                      className="btn-primary"
                    >
                      Jetzt optimieren
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 