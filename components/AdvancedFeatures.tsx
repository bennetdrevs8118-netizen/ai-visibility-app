'use client';

import { useState } from 'react';

interface Feature {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  category: 'analysis' | 'monitoring' | 'automation' | 'reporting';
  impact: 'high' | 'medium' | 'low';
  complexity: 'simple' | 'moderate' | 'complex';
}

export default function AdvancedFeatures() {
  const [features, setFeatures] = useState<Feature[]>([
    {
      id: 'schema-org-generator',
      name: 'Schema.org Generator',
      description: 'Automatische Generierung von strukturierten Daten basierend auf Ihrem Content',
      enabled: true,
      category: 'analysis',
      impact: 'high',
      complexity: 'moderate'
    },
    {
      id: 'ai-content-optimizer',
      name: 'KI-Content Optimizer',
      description: 'Intelligente Vorschläge zur Optimierung Ihrer Inhalte für KI-Algorithmen',
      enabled: true,
      category: 'analysis',
      impact: 'high',
      complexity: 'complex'
    },
    {
      id: 'real-time-monitoring',
      name: 'Echtzeit-Monitoring',
      description: 'Kontinuierliche Überwachung der KI-Sichtbarkeit mit sofortigen Benachrichtigungen',
      enabled: true,
      category: 'monitoring',
      impact: 'high',
      complexity: 'moderate'
    },
    {
      id: 'automated-reports',
      name: 'Automatisierte Reports',
      description: 'Wöchentliche und monatliche Berichte über KI-Sichtbarkeitsverbesserungen',
      enabled: false,
      category: 'reporting',
      impact: 'medium',
      complexity: 'simple'
    },
    {
      id: 'competitor-analysis',
      name: 'Wettbewerbsanalyse',
      description: 'Vergleichen Sie Ihre KI-Sichtbarkeit mit der Ihrer Konkurrenten',
      enabled: false,
      category: 'analysis',
      impact: 'medium',
      complexity: 'moderate'
    },
    {
      id: 'ai-chatbot-integration',
      name: 'KI-Chatbot Integration',
      description: 'Integrieren Sie Ihre Website mit KI-Chatbots für bessere Sichtbarkeit',
      enabled: false,
      category: 'automation',
      impact: 'high',
      complexity: 'complex'
    },
    {
      id: 'voice-search-optimization',
      name: 'Voice Search Optimierung',
      description: 'Optimieren Sie Ihre Inhalte für Sprachsuche und Voice Assistants',
      enabled: false,
      category: 'analysis',
      impact: 'medium',
      complexity: 'moderate'
    },
    {
      id: 'ai-powered-seo',
      name: 'KI-gestütztes SEO',
      description: 'Automatische Keyword-Optimierung basierend auf KI-Trends',
      enabled: true,
      category: 'automation',
      impact: 'high',
      complexity: 'complex'
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState<'all' | 'analysis' | 'monitoring' | 'automation' | 'reporting'>('all');
  const [selectedFeature, setSelectedFeature] = useState<Feature | null>(null);

  const filteredFeatures = features.filter(feature => 
    selectedCategory === 'all' || feature.category === selectedCategory
  );

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'analysis': return 'bg-blue-100 text-blue-800';
      case 'monitoring': return 'bg-green-100 text-green-800';
      case 'automation': return 'bg-purple-100 text-purple-800';
      case 'reporting': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'analysis': return 'Analyse';
      case 'monitoring': return 'Monitoring';
      case 'automation': return 'Automatisierung';
      case 'reporting': return 'Reporting';
      default: return 'Sonstiges';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'complex': return 'text-red-600';
      case 'moderate': return 'text-yellow-600';
      case 'simple': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const handleToggleFeature = (featureId: string) => {
    setFeatures(prev => prev.map(feature => 
      feature.id === featureId ? { ...feature, enabled: !feature.enabled } : feature
    ));
  };

  const handleViewFeature = (feature: Feature) => {
    setSelectedFeature(feature);
  };

  const handleCloseFeature = () => {
    setSelectedFeature(null);
  };

  const handleConfigureFeature = (featureId: string) => {
    const feature = features.find(f => f.id === featureId);
    if (!feature) {
      alert('Feature nicht gefunden.');
      return;
    }

    const configOptions = [
      {
        id: 1,
        name: 'Benachrichtigungen einstellen',
        description: 'E-Mail, Slack, Webhook-Benachrichtigungen konfigurieren',
        icon: '🔔'
      },
      {
        id: 2,
        name: 'Automatisierung konfigurieren',
        description: 'Automatische Aktionen und Workflows einrichten',
        icon: '🤖'
      },
      {
        id: 3,
        name: 'Schwellenwerte anpassen',
        description: 'Trigger-Werte für Alarme und Aktionen',
        icon: '📊'
      },
      {
        id: 4,
        name: 'Integration einrichten',
        description: 'API-Keys, Webhooks, externe Dienste',
        icon: '🔗'
      },
      {
        id: 5,
        name: 'Erweiterte Einstellungen',
        description: 'Performance, Sicherheit, Backup-Optionen',
        icon: '⚙️'
      }
    ];

    const configDialog = `
🔧 FEATURE-KONFIGURATION

Feature: ${feature.name}
Status: ${feature.enabled ? '✅ Aktiviert' : '❌ Deaktiviert'}
Impact: ${feature.impact === 'high' ? '🔴 Hoch' : feature.impact === 'medium' ? '🟡 Mittel' : '🟢 Niedrig'}
Komplexität: ${feature.complexity === 'complex' ? '🔴 Komplex' : feature.complexity === 'moderate' ? '🟡 Moderat' : '🟢 Einfach'}

Beschreibung: ${feature.description}

Verfügbare Konfigurationsoptionen:
${configOptions.map(opt => `
${opt.id}. ${opt.icon} ${opt.name}
   ${opt.description}
`).join('\n')}

Wählen Sie eine Option (1-5) oder 'X' zum Abbrechen:
    `.trim();

    const selectedOption = prompt(configDialog);

    if (selectedOption && ['1', '2', '3', '4', '5'].includes(selectedOption)) {
      const option = configOptions.find(opt => opt.id === parseInt(selectedOption));
      
      // Handle specific configuration options
      switch (selectedOption) {
        case '1':
          const notificationDialog = `
🔔 BENACHRICHTIGUNGEN FÜR: ${feature.name}

Verfügbare Kanäle:
1. 📧 E-Mail (Standard)
2. 💬 Slack
3. 📱 SMS
4. 🌐 Webhook
5. 🔔 Push-Benachrichtigungen

Kanal auswählen (1-5): `;
          const selectedChannel = prompt(notificationDialog);
          if (selectedChannel && ['1', '2', '3', '4', '5'].includes(selectedChannel)) {
            const channels = ['E-Mail', 'Slack', 'SMS', 'Webhook', 'Push-Benachrichtigungen'];
            const frequency = prompt(`Häufigkeit für ${channels[parseInt(selectedChannel)-1]} (sofort/15min/1h/täglich): `) || 'sofort';
            alert(`🔔 Benachrichtigungskanal "${channels[parseInt(selectedChannel)-1]}" für ${feature.name} konfiguriert!\n\n⏰ Häufigkeit: ${frequency}`);
          }
          break;
        case '2':
          const automationDialog = `
🤖 AUTOMATISIERUNG FÜR: ${feature.name}

Verfügbare Automatisierungen:
1. 🔄 Automatische Wiederholung bei Fehlern
2. 📈 Automatische Skalierung
3. 🕐 Zeitbasierte Aktionen
4. 📊 Intelligente Anpassungen

Automatisierung auswählen (1-4): `;
          const selectedAutomation = prompt(automationDialog);
          if (selectedAutomation && ['1', '2', '3', '4'].includes(selectedAutomation)) {
            const automations = ['Automatische Wiederholung', 'Automatische Skalierung', 'Zeitbasierte Aktionen', 'Intelligente Anpassungen'];
            alert(`🤖 Automatisierung "${automations[parseInt(selectedAutomation)-1]}" für ${feature.name} aktiviert!`);
          }
          break;
        case '3':
          const thresholdDialog = `
📊 SCHWELLENWERTE FÜR: ${feature.name}

Aktuelle Schwellenwerte:
• Warnung: 70%
• Kritisch: 50%
• Erfolg: 90%

Neue Werte eingeben (Enter für Standard):
Warnung (%): `;
          const newWarning = prompt(thresholdDialog) || '70';
          const newCritical = prompt('Kritisch (%): ') || '50';
          const newSuccess = prompt('Erfolg (%): ') || '90';
          alert(`📊 Schwellenwerte für ${feature.name} aktualisiert!\n\n⚠️ Warnung: ${newWarning}%\n❌ Kritisch: ${newCritical}%\n✅ Erfolg: ${newSuccess}%`);
          break;
        case '4':
          const integrationDialog = `
🔗 INTEGRATION FÜR: ${feature.name}

Verfügbare Integrationen:
1. 🔑 API-Keys verwalten
2. 🌐 Webhook-URLs
3. 📊 Analytics-Dienste
4. 🛠️ Entwickler-Tools

Integration auswählen (1-4): `;
          const selectedIntegration = prompt(integrationDialog);
          if (selectedIntegration && ['1', '2', '3', '4'].includes(selectedIntegration)) {
            const integrations = ['API-Keys', 'Webhook-URLs', 'Analytics-Dienste', 'Entwickler-Tools'];
            alert(`🔗 Integration "${integrations[parseInt(selectedIntegration)-1]}" für ${feature.name} konfiguriert!`);
          }
          break;
        case '5':
          const advancedDialog = `
⚙️ ERWEITERTE EINSTELLUNGEN FÜR: ${feature.name}

Optionen:
1. 🚀 Performance-Optimierung
2. 🔒 Sicherheitseinstellungen
3. 💾 Backup & Wiederherstellung
4. 🧪 Entwickler-Modus

Option auswählen (1-4): `;
          const selectedAdvanced = prompt(advancedDialog);
          if (selectedAdvanced && ['1', '2', '3', '4'].includes(selectedAdvanced)) {
            const advancedOptions = ['Performance-Optimierung', 'Sicherheitseinstellungen', 'Backup & Wiederherstellung', 'Entwickler-Modus'];
            alert(`⚙️ Erweiterte Einstellung "${advancedOptions[parseInt(selectedAdvanced)-1]}" für ${feature.name} aktiviert!`);
          }
          break;
      }
    }
  };

  const enabledFeatures = features.filter(f => f.enabled).length;
  const totalFeatures = features.length;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>⚙️</span>
          <span>Erweiterte Features</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Erweiterte{' '}
          <span className="text-gradient">KI-Features</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Aktivieren Sie erweiterte Funktionen für maximale KI-Sichtbarkeit und automatisierte Optimierung.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{totalFeatures}</div>
          <div className="text-sm text-gray-600">Verfügbare Features</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{enabledFeatures}</div>
          <div className="text-sm text-gray-600">Aktivierte Features</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">
            {Math.round((enabledFeatures / totalFeatures) * 100)}%
          </div>
          <div className="text-sm text-gray-600">Feature-Nutzung</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-orange-600 mb-2">4</div>
          <div className="text-sm text-gray-600">High-Impact Features</div>
        </div>
      </div>

      {/* Category Filters */}
      <div className="card p-6 mb-8">
        <div className="flex flex-wrap gap-2">
          {(['all', 'analysis', 'monitoring', 'automation', 'reporting'] as const).map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category === 'all' ? 'Alle Kategorien' : getCategoryText(category)}
            </button>
          ))}
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {filteredFeatures.map((feature) => (
          <div key={feature.id} className="card p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-gray-900 mb-2">{feature.name}</h3>
                <p className="text-sm text-gray-600 mb-3">{feature.description}</p>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(feature.category)}`}>
                  {getCategoryText(feature.category)}
                </span>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Impact:</span>
                <span className={`font-medium ${getImpactColor(feature.impact)}`}>
                  {feature.impact === 'high' ? 'Hoch' : feature.impact === 'medium' ? 'Mittel' : 'Niedrig'}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Komplexität:</span>
                <span className={`font-medium ${getComplexityColor(feature.complexity)}`}>
                  {feature.complexity === 'complex' ? 'Komplex' : feature.complexity === 'moderate' ? 'Moderat' : 'Einfach'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleViewFeature(feature)}
                  className="btn-ghost text-sm"
                >
                  Details
                </button>
                {feature.enabled && (
                  <button
                    onClick={() => handleConfigureFeature(feature.id)}
                    className="btn-ghost text-sm"
                  >
                    Konfigurieren
                  </button>
                )}
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={feature.enabled}
                  onChange={() => handleToggleFeature(feature.id)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        ))}
      </div>

      {/* Feature Recommendations */}
      <div className="card p-8">
        <h3 className="text-2xl font-bold text-gray-900 mb-6">Feature-Empfehlungen</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl">
            <h4 className="text-lg font-bold text-blue-900 mb-3">🚀 Nächste Schritte</h4>
            <ul className="space-y-2 text-sm text-blue-800">
              <li>• Aktivieren Sie "Automatisierte Reports" für bessere Übersicht</li>
              <li>• Nutzen Sie "Wettbewerbsanalyse" für strategische Vorteile</li>
              <li>• Implementieren Sie "Voice Search Optimierung" für Zukunftssicherheit</li>
            </ul>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl">
            <h4 className="text-lg font-bold text-green-900 mb-3">💡 Pro-Tipps</h4>
            <ul className="space-y-2 text-sm text-green-800">
              <li>• Kombinieren Sie mehrere Features für maximale Wirkung</li>
              <li>• Überwachen Sie die Performance nach Feature-Aktivierung</li>
              <li>• Nutzen Sie die Konfigurationsoptionen für optimale Ergebnisse</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Feature Details Modal */}
      {selectedFeature && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-bold text-gray-900">{selectedFeature.name}</h3>
                <button
                  onClick={handleCloseFeature}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">Beschreibung</h4>
                  <p className="text-gray-900">{selectedFeature.description}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="card p-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600 mb-1">
                        {getCategoryText(selectedFeature.category)}
                      </div>
                      <div className="text-xs text-gray-600">Kategorie</div>
                    </div>
                  </div>
                  <div className="card p-4">
                    <div className="text-center">
                      <div className={`text-lg font-bold mb-1 ${getImpactColor(selectedFeature.impact)}`}>
                        {selectedFeature.impact === 'high' ? 'Hoch' : selectedFeature.impact === 'medium' ? 'Mittel' : 'Niedrig'}
                      </div>
                      <div className="text-xs text-gray-600">Impact</div>
                    </div>
                  </div>
                  <div className="card p-4">
                    <div className="text-center">
                      <div className={`text-lg font-bold mb-1 ${getComplexityColor(selectedFeature.complexity)}`}>
                        {selectedFeature.complexity === 'complex' ? 'Komplex' : selectedFeature.complexity === 'moderate' ? 'Moderat' : 'Einfach'}
                      </div>
                      <div className="text-xs text-gray-600">Komplexität</div>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Vorteile</h4>
                  <ul className="space-y-2 text-sm text-gray-700">
                    <li>• Verbesserte KI-Sichtbarkeit</li>
                    <li>• Automatisierte Optimierung</li>
                    <li>• Bessere Nutzererfahrung</li>
                    <li>• Wettbewerbsvorteile</li>
                  </ul>
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    onClick={handleCloseFeature}
                    className="btn-secondary"
                  >
                    Schließen
                  </button>
                  <button
                    onClick={() => handleToggleFeature(selectedFeature.id)}
                    className={`${selectedFeature.enabled ? 'btn-secondary' : 'btn-primary'}`}
                  >
                    {selectedFeature.enabled ? 'Deaktivieren' : 'Aktivieren'}
                  </button>
                  {selectedFeature.enabled && (
                    <button
                      onClick={() => handleConfigureFeature(selectedFeature.id)}
                      className="btn-primary"
                    >
                      Konfigurieren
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