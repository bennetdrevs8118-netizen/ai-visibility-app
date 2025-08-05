'use client';

import { useState, useEffect } from 'react';

interface MonitoringItem {
  id: number;
  website: string;
  status: 'healthy' | 'warning' | 'critical';
  score: number;
  lastCheck: string;
  trend: 'up' | 'down' | 'stable';
  customerName: string;
  uptime: number;
  responseTime: number;
  alerts: number;
  interval: 'monthly' | 'quarterly' | 'yearly';
  nextCheck: string;
}

interface Alert {
  id: number;
  type: 'critical' | 'warning' | 'info';
  title: string;
  message: string;
  website: string;
  timestamp: string;
  resolved: boolean;
}

export default function MonitoringDashboard() {
  const [monitoringItems, setMonitoringItems] = useState<MonitoringItem[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [selectedItem, setSelectedItem] = useState<MonitoringItem | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'healthy' | 'warning' | 'critical'>('all');
  const [selectedInterval, setSelectedInterval] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');

  // Mock data
  useEffect(() => {
    const mockItems: MonitoringItem[] = [
      {
        id: 1,
        website: 'https://www.nike.com/de/',
        status: 'healthy',
        score: 85,
        lastCheck: '2024-01-15 14:30',
        trend: 'up',
        customerName: 'Nike Deutschland',
        uptime: 99.9,
        responseTime: 245,
        alerts: 0,
        interval: 'monthly',
        nextCheck: '2024-02-15 14:30'
      },
      {
        id: 2,
        website: 'https://www.adidas.de/',
        status: 'warning',
        score: 62,
        lastCheck: '2024-01-15 14:25',
        trend: 'down',
        customerName: 'Adidas AG',
        uptime: 98.5,
        responseTime: 890,
        alerts: 2,
        interval: 'quarterly',
        nextCheck: '2024-04-15 14:25'
      },
      {
        id: 3,
        website: 'https://www.puma.com/',
        status: 'critical',
        score: 41,
        lastCheck: '2024-01-15 14:20',
        trend: 'down',
        customerName: 'Puma SE',
        uptime: 95.2,
        responseTime: 1200,
        alerts: 5,
        interval: 'monthly',
        nextCheck: '2024-02-15 14:20'
      },
      {
        id: 4,
        website: 'https://www.reebok.com/',
        status: 'healthy',
        score: 92,
        lastCheck: '2024-01-15 14:15',
        trend: 'up',
        customerName: 'Reebok International',
        uptime: 99.8,
        responseTime: 180,
        alerts: 0,
        interval: 'yearly',
        nextCheck: '2025-01-15 14:15'
      }
    ];

    const mockAlerts: Alert[] = [
      {
        id: 1,
        type: 'critical',
        title: 'Kritischer Performance-Abfall',
        message: 'Response Time über 1000ms für Adidas.de',
        website: 'https://www.adidas.de/',
        timestamp: '2024-01-15 14:25',
        resolved: false
      },
      {
        id: 2,
        type: 'warning',
        title: 'Score unter Schwellenwert',
        message: 'KI-Sichtbarkeits-Score unter 50 für Puma.com',
        website: 'https://www.puma.com/',
        timestamp: '2024-01-15 14:20',
        resolved: false
      }
    ];

    setMonitoringItems(mockItems);
    setAlerts(mockAlerts);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-100 text-green-800';
      case 'warning': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'healthy': return 'Gesund';
      case 'warning': return 'Warnung';
      case 'critical': return 'Kritisch';
      default: return 'Unbekannt';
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

  const getIntervalText = (interval: string) => {
    switch (interval) {
      case 'monthly': return 'Monatlich';
      case 'quarterly': return 'Quartalsweise';
      case 'yearly': return 'Jährlich';
      default: return 'Unbekannt';
    }
  };

  const getIntervalColor = (interval: string) => {
    switch (interval) {
      case 'monthly': return 'bg-blue-100 text-blue-800';
      case 'quarterly': return 'bg-purple-100 text-purple-800';
      case 'yearly': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleViewDetails = (item: MonitoringItem) => {
    setSelectedItem(item);
  };

  const handleCloseDetails = () => {
    setSelectedItem(null);
  };

  const handleResolveAlert = (alertId: number) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  const handleRunCheck = async (itemId: number) => {
    const item = monitoringItems.find(i => i.id === itemId);
    if (!item) {
      alert('Überwachungselement nicht gefunden.');
      return;
    }

    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: item.website,
          customerName: item.customerName,
          customerCompany: item.customerName
        }),
      });

      const data = await res.json();
      
      if (data?.resultText) {
        alert(`Überwachungsprüfung für ${item.customerName} erfolgreich durchgeführt!\n\nNeue Daten werden in der Übersicht aktualisiert.`);
        console.log('Monitoring check results:', data.resultText);
      } else {
        alert('Fehler bei der Überwachungsprüfung. Bitte versuchen Sie es erneut.');
      }
    } catch (error) {
      console.error('Fehler bei der Überwachungsprüfung:', error);
      alert('Fehler bei der Überwachungsprüfung. Bitte versuchen Sie es erneut.');
    }
  };

  const handleConfigureMonitoring = (itemId: number) => {
    const item = monitoringItems.find(i => i.id === itemId);
    if (!item) {
      alert('Überwachungselement nicht gefunden.');
      return;
    }

    const configOptions = [
      { id: 1, name: 'Überwachungsintervall ändern', description: 'Häufigkeit der Prüfungen anpassen' },
      { id: 2, name: 'Alarm-Schwellenwerte anpassen', description: 'Werte für Warnungen und kritische Alarme' },
      { id: 3, name: 'Benachrichtigungen konfigurieren', description: 'E-Mail, SMS, Slack-Integration' },
      { id: 4, name: 'Erweiterte Einstellungen', description: 'Performance-Optimierung, Retry-Logik' },
      { id: 5, name: 'Backup-Konfiguration', description: 'Sicherung und Wiederherstellung' }
    ];

    const configDialog = `
🔧 KONFIGURATION FÜR: ${item.customerName}
🌐 Website: ${item.website}
📊 Aktueller Score: ${item.score}/100
⏰ Letzte Prüfung: ${new Date(item.lastCheck).toLocaleString('de-DE')}

Verfügbare Optionen:
${configOptions.map(opt => `${opt.id}. ${opt.name}
   ${opt.description}`).join('\n\n')}

Wählen Sie eine Option (1-5) oder 'X' zum Abbrechen:
    `.trim();

    const selectedOption = prompt(configDialog);

    if (selectedOption && ['1', '2', '3', '4', '5'].includes(selectedOption)) {
      const option = configOptions.find(opt => opt.id === parseInt(selectedOption));
      
      switch (selectedOption) {
        case '1':
          handleChangeInterval(itemId);
          break;
        case '2':
          const thresholdDialog = `
🎯 ALARM-SCHWELLENWERTE FÜR: ${item.customerName}

Aktuelle Werte:
• Warnung: Score < 70
• Kritisch: Score < 50
• Uptime Warnung: < 98%
• Response Time Warnung: > 800ms

Neue Werte eingeben (Enter für Standard):
Warnung Score (Standard: 70): `;
          const newWarningScore = prompt(thresholdDialog) || '70';
          const newCriticalScore = prompt('Kritisch Score (Standard: 50): ') || '50';
          alert(`Schwellenwerte für ${item.customerName} aktualisiert!\nWarnung: ${newWarningScore}, Kritisch: ${newCriticalScore}`);
          break;
        case '3':
          const notificationDialog = `
🔔 BENACHRICHTIGUNGEN FÜR: ${item.customerName}

Verfügbare Kanäle:
1. E-Mail (aktiviert)
2. Slack (deaktiviert)
3. SMS (deaktiviert)
4. Webhook (deaktiviert)

Kanal aktivieren (1-4): `;
          const selectedChannel = prompt(notificationDialog);
          if (selectedChannel && ['1', '2', '3', '4'].includes(selectedChannel)) {
            const channels = ['E-Mail', 'Slack', 'SMS', 'Webhook'];
            alert(`Benachrichtigungskanal "${channels[parseInt(selectedChannel)-1]}" für ${item.customerName} konfiguriert!`);
          }
          break;
        case '4':
          const advancedDialog = `
⚙️ ERWEITERTE EINSTELLUNGEN FÜR: ${item.customerName}

Optionen:
1. Performance-Monitoring aktivieren
2. Retry-Logik konfigurieren
3. Cache-Einstellungen
4. Proxy-Konfiguration

Option wählen (1-4): `;
          const advancedOption = prompt(advancedDialog);
          if (advancedOption && ['1', '2', '3', '4'].includes(advancedOption)) {
            const options = ['Performance-Monitoring', 'Retry-Logik', 'Cache-Einstellungen', 'Proxy-Konfiguration'];
            alert(`Erweiterte Einstellung "${options[parseInt(advancedOption)-1]}" für ${item.customerName} aktiviert!`);
          }
          break;
        case '5':
          const backupDialog = `
💾 BACKUP-KONFIGURATION FÜR: ${item.customerName}

Optionen:
1. Konfiguration exportieren
2. Konfiguration importieren
3. Backup erstellen
4. Wiederherstellen

Option wählen (1-4): `;
          const backupOption = prompt(backupDialog);
          if (backupOption && ['1', '2', '3', '4'].includes(backupOption)) {
            const options = ['Exportieren', 'Importieren', 'Backup erstellen', 'Wiederherstellen'];
            alert(`Backup-Option "${options[parseInt(backupOption)-1]}" für ${item.customerName} ausgeführt!`);
          }
          break;
      }
    }
  };

  const handleChangeInterval = (itemId: number) => {
    const item = monitoringItems.find(i => i.id === itemId);
    if (!item) {
      alert('Überwachungselement nicht gefunden.');
      return;
    }

    const intervalOptions = [
      { value: 'monthly', label: 'Monatlich' },
      { value: 'quarterly', label: 'Quartalsweise' },
      { value: 'yearly', label: 'Jährlich' }
    ];

    const selectedInterval = prompt(
      `Intervall für ${item.customerName} ändern:\n\n` +
      intervalOptions.map((opt, index) => `${index + 1}. ${opt.label}`).join('\n') +
      '\n\nAktuelles Intervall: ' + getIntervalText(item.interval) +
      '\n\nWählen Sie ein neues Intervall (1-3):'
    );

    if (selectedInterval && ['1', '2', '3'].includes(selectedInterval)) {
      const newInterval = intervalOptions[parseInt(selectedInterval) - 1].value as 'monthly' | 'quarterly' | 'yearly';
      
      // Calculate next check date based on new interval
      const lastCheckDate = new Date(item.lastCheck);
      let nextCheckDate = new Date(lastCheckDate);
      
      switch (newInterval) {
        case 'monthly':
          nextCheckDate.setMonth(nextCheckDate.getMonth() + 1);
          break;
        case 'quarterly':
          nextCheckDate.setMonth(nextCheckDate.getMonth() + 3);
          break;
        case 'yearly':
          nextCheckDate.setFullYear(nextCheckDate.getFullYear() + 1);
          break;
      }

      // Update the monitoring item
      setMonitoringItems(prev => prev.map(i => 
        i.id === itemId 
          ? { ...i, interval: newInterval, nextCheck: nextCheckDate.toISOString().slice(0, 16).replace('T', ' ') }
          : i
      ));

      alert(`Intervall für ${item.customerName} wurde auf "${getIntervalText(newInterval)}" geändert.\n\nNächste Prüfung: ${nextCheckDate.toLocaleDateString('de-DE')}`);
    }
  };

  // Filter items based on status and interval
  const filteredItems = monitoringItems.filter(item => {
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesInterval = selectedInterval === 'monthly' || item.interval === selectedInterval;
    return matchesStatus && matchesInterval;
  });

  const totalActive = monitoringItems.length;
  const averageScore = Math.round(monitoringItems.reduce((sum, item) => sum + item.score, 0) / totalActive);
  const activeAlerts = alerts.filter(alert => !alert.resolved).length;
  const averageUptime = Math.round(monitoringItems.reduce((sum, item) => sum + item.uptime, 0) / totalActive * 10) / 10;

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>📈</span>
          <span>Live Monitoring</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Echtzeit{' '}
          <span className="text-gradient">Überwachung</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Überwachen Sie die KI-Sichtbarkeit Ihrer Websites in Echtzeit und erhalten Sie sofortige Benachrichtigungen bei Problemen.
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{totalActive}</div>
          <div className="text-sm text-gray-600">Aktive Überwachungen</div>
          <div className="text-xs text-green-600 mt-1">+2 diese Woche</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">{averageScore}/100</div>
          <div className="text-sm text-gray-600">Durchschnittsscore</div>
          <div className="text-xs text-green-600 mt-1">+3 vs. letzter Monat</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-red-600 mb-2">{activeAlerts}</div>
          <div className="text-sm text-gray-600">Aktive Alarme</div>
          <div className="text-xs text-red-600 mt-1">2 kritisch, 1 warnung</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-purple-600 mb-2">{averageUptime}%</div>
          <div className="text-sm text-gray-600">Durchschnittliche Uptime</div>
          <div className="text-xs text-green-600 mt-1">Letzte 30 Tage</div>
        </div>
      </div>

      {/* Filters and Actions */}
      <div className="card p-6 mb-8">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2">
            {(['all', 'healthy', 'warning', 'critical'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  filterStatus === status
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status === 'all' ? 'Alle' : 
                 status === 'healthy' ? 'Gesund' :
                 status === 'warning' ? 'Warnung' : 'Kritisch'}
              </button>
            ))}
          </div>
          
          {/* Interval Filter */}
          <div className="border-t border-gray-200 pt-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-3">Überwachungsintervall</h4>
            <div className="flex gap-2">
              {(['monthly', 'quarterly', 'yearly'] as const).map((interval) => (
                <button
                  key={interval}
                  onClick={() => setSelectedInterval(interval)}
                  className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    selectedInterval === interval
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {getIntervalText(interval)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Monitoring Table */}
      <div className="card overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-900">Aktive Überwachungen</h3>
          <p className="text-sm text-gray-600 mt-1">Echtzeit-Status aller überwachten Websites</p>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Website</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Score</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Uptime</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Response Time</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Intervall</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Nächste Prüfung</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Trend</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.website.replace(/^https?:\/\//, '')}</div>
                      <div className="text-sm text-gray-500">{item.customerName}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {getStatusText(item.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-lg font-bold ${item.score >= 80 ? 'text-green-600' : item.score >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {item.score}/100
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${item.uptime >= 99 ? 'text-green-600' : item.uptime >= 95 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {item.uptime}%
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-medium ${item.responseTime <= 300 ? 'text-green-600' : item.responseTime <= 800 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {item.responseTime}ms
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getIntervalColor(item.interval)}`}>
                      {getIntervalText(item.interval)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(item.nextCheck).toLocaleDateString('de-DE')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-lg ${getTrendColor(item.trend)}`}>
                      {getTrendIcon(item.trend)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRunCheck(item.id)}
                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Prüfung starten
                      </button>
                      <button
                        onClick={() => handleConfigureMonitoring(item.id)}
                        className="px-3 py-1 bg-gray-600 text-white text-xs rounded-lg hover:bg-gray-700 transition-colors"
                      >
                        Konfigurieren
                      </button>
                      <button
                        onClick={() => handleViewDetails(item)}
                        className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="card">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-xl font-bold text-gray-900">Aktive Alarme</h3>
          <p className="text-sm text-gray-600 mt-1">Benachrichtigungen und Warnungen</p>
        </div>
        
        <div className="p-6">
          {alerts.filter(alert => !alert.resolved).length === 0 ? (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">🎉</div>
              <h4 className="text-lg font-semibold text-gray-900 mb-2">Keine aktiven Alarme</h4>
              <p className="text-gray-600">Alle Systeme funktionieren einwandfrei!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {alerts.filter(alert => !alert.resolved).map((alert) => (
                <div key={alert.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-3 h-3 rounded-full ${
                      alert.type === 'critical' ? 'bg-red-500' :
                      alert.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                    }`}></div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{alert.title}</h4>
                      <p className="text-sm text-gray-600">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">{alert.website} • {new Date(alert.timestamp).toLocaleString('de-DE')}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleResolveAlert(alert.id)}
                    className="px-3 py-1 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Als gelöst markieren
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">Details: {selectedItem.customerName}</h3>
              <button
                onClick={handleCloseDetails}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Website-Informationen</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Website:</span>
                    <p className="font-medium">{selectedItem.website}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Status:</span>
                    <p className="font-medium">{getStatusText(selectedItem.status)}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Score:</span>
                    <p className="font-medium">{selectedItem.score}/100</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Trend:</span>
                    <p className="font-medium">{getTrendIcon(selectedItem.trend)} {selectedItem.trend}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Performance-Metriken</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Uptime:</span>
                    <p className="font-medium">{selectedItem.uptime}%</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Response Time:</span>
                    <p className="font-medium">{selectedItem.responseTime}ms</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Aktive Alarme:</span>
                    <p className="font-medium">{selectedItem.alerts}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Intervall:</span>
                    <p className="font-medium">{getIntervalText(selectedItem.interval)}</p>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">Zeitplanung</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-gray-600">Letzte Prüfung:</span>
                    <p className="font-medium">{new Date(selectedItem.lastCheck).toLocaleString('de-DE')}</p>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">Nächste Prüfung:</span>
                    <p className="font-medium">{new Date(selectedItem.nextCheck).toLocaleString('de-DE')}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-8">
              <button
                onClick={() => handleRunCheck(selectedItem.id)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sofort prüfen
              </button>
              <button
                onClick={() => handleConfigureMonitoring(selectedItem.id)}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                Konfigurieren
              </button>
              <button
                onClick={handleCloseDetails}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 