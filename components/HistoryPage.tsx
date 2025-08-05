'use client';

import { useState } from 'react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface AnalysisHistory {
  id: number;
  url: string;
  date: string;
  status: 'completed' | 'in-progress' | 'failed';
  score: number;
  recommendations: number;
  customerName: string;
  customerCompany: string;
}

export default function HistoryPage() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'completed' | 'in-progress' | 'failed'>('all');
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisHistory | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const mockHistory: AnalysisHistory[] = [
    {
      id: 1,
      url: 'https://www.nike.com/de/',
      date: '2024-01-15',
      status: 'completed',
      score: 85,
      recommendations: 12,
      customerName: 'Max Mustermann',
      customerCompany: 'Nike Deutschland'
    },
    {
      id: 2,
      url: 'https://www.adidas.de/',
      date: '2024-01-14',
      status: 'completed',
      score: 78,
      recommendations: 8,
      customerName: 'Anna Schmidt',
      customerCompany: 'Adidas AG'
    },
    {
      id: 3,
      url: 'https://www.puma.com/',
      date: '2024-01-13',
      status: 'in-progress',
      score: 0,
      recommendations: 0,
      customerName: 'Tom Weber',
      customerCompany: 'Puma SE'
    },
    {
      id: 4,
      url: 'https://www.reebok.com/',
      date: '2024-01-12',
      status: 'failed',
      score: 0,
      recommendations: 0,
      customerName: 'Lisa Müller',
      customerCompany: 'Reebok International'
    },
    {
      id: 5,
      url: 'https://www.underarmour.com/',
      date: '2024-01-11',
      status: 'completed',
      score: 92,
      recommendations: 15,
      customerName: 'Paul Fischer',
      customerCompany: 'Under Armour'
    }
  ];

  const filteredHistory = mockHistory.filter(item => {
    const matchesFilter = selectedFilter === 'all' || item.status === selectedFilter;
    const matchesSearch = item.url.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.customerCompany.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Abgeschlossen';
      case 'in-progress': return 'In Bearbeitung';
      case 'failed': return 'Fehlgeschlagen';
      default: return 'Unbekannt';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const handleViewDetails = (analysis: AnalysisHistory) => {
    setSelectedAnalysis(analysis);
  };

  const handleCloseDetails = () => {
    setSelectedAnalysis(null);
  };

  const handleRerunAnalysis = (id: number) => {
    // Simulate rerunning analysis
    console.log(`Rerunning analysis for ID: ${id}`);
    alert('Analyse wird neu gestartet...');
  };

  const handleExportReport = (id: number) => {
    const analysis = mockHistory.find(item => item.id === id);
    if (!analysis) {
      alert('Analyse nicht gefunden.');
      return;
    }

    // Create a temporary div for the report content
    const reportDiv = document.createElement('div');
    reportDiv.style.position = 'absolute';
    reportDiv.style.left = '-9999px';
    reportDiv.style.top = '0';
    reportDiv.style.width = '800px';
    reportDiv.style.padding = '40px';
    reportDiv.style.backgroundColor = 'white';
    reportDiv.style.fontFamily = 'Arial, sans-serif';
    reportDiv.innerHTML = `
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #1f2937; font-size: 32px; margin-bottom: 10px;">KI-Sichtbarkeitsanalyse</h1>
        <p style="color: #6b7280; font-size: 16px;">Erstellt am ${new Date(analysis.date).toLocaleDateString('de-DE')}</p>
        <div style="width: 60px; height: 4px; background: linear-gradient(90deg, #3b82f6, #8b5cf6); margin: 20px auto; border-radius: 2px;"></div>
      </div>
      
      <div style="margin-bottom: 30px;">
        <h2 style="color: #1f2937; font-size: 24px; margin-bottom: 15px;">📋 Analyse-Details</h2>
        <table style="width: 100%; border-collapse: collapse; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
          <tr style="background-color: #f9fafb;">
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #374151; width: 30%;">🌐 URL:</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #1f2937;">${analysis.url}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #374151;">👤 Kunde:</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #1f2937;">${analysis.customerName}</td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #374151;">🏢 Unternehmen:</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #1f2937;">${analysis.customerCompany}</td>
          </tr>
          <tr>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; font-weight: bold; color: #374151;">📊 Status:</td>
            <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; color: #1f2937;">
              <span style="padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: normal; ${analysis.status === 'completed' ? 'background-color: #dcfce7; color: #166534;' : analysis.status === 'in-progress' ? 'background-color: #fef3c7; color: #92400e;' : 'background-color: #fee2e2; color: #991b1b;'}">
                ${getStatusText(analysis.status)}
              </span>
            </td>
          </tr>
          <tr style="background-color: #f9fafb;">
            <td style="padding: 12px; font-weight: bold; color: #374151;">📅 Analysedatum:</td>
            <td style="padding: 12px; color: #1f2937;">${new Date(analysis.date).toLocaleDateString('de-DE', { year: 'numeric', month: 'long', day: 'numeric' })}</td>
          </tr>
        </table>
      </div>
      
      ${analysis.status === 'completed' ? `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #1f2937; font-size: 24px; margin-bottom: 15px;">📈 Analyse-Ergebnisse</h2>
          <div style="display: flex; gap: 20px; margin-bottom: 20px;">
            <div style="flex: 1; text-align: center; padding: 24px; border: 2px solid #e5e7eb; border-radius: 12px; background: linear-gradient(135deg, #f8fafc, #f1f5f9);">
              <div style="font-size: 42px; font-weight: bold; color: ${getScoreColor(analysis.score).replace('text-', '').replace('-600', '') === 'green' ? '#059669' : getScoreColor(analysis.score).replace('text-', '').replace('-600', '') === 'yellow' ? '#d97706' : '#dc2626'}; margin-bottom: 8px;">
                ${analysis.score}/100
              </div>
              <div style="color: #6b7280; font-size: 14px; font-weight: 500;">KI-Sichtbarkeits-Score</div>
              <div style="margin-top: 8px; font-size: 12px; color: #9ca3af;">
                ${analysis.score >= 90 ? 'Exzellent' : analysis.score >= 80 ? 'Sehr gut' : analysis.score >= 70 ? 'Gut' : analysis.score >= 60 ? 'Befriedigend' : 'Verbesserungsbedarf'}
              </div>
            </div>
            <div style="flex: 1; text-align: center; padding: 24px; border: 2px solid #e5e7eb; border-radius: 12px; background: linear-gradient(135deg, #f8fafc, #f1f5f9);">
              <div style="font-size: 42px; font-weight: bold; color: #2563eb; margin-bottom: 8px;">
                ${analysis.recommendations}
              </div>
              <div style="color: #6b7280; font-size: 14px; font-weight: 500;">Optimierungsempfehlungen</div>
              <div style="margin-top: 8px; font-size: 12px; color: #9ca3af;">
                Konkrete Maßnahmen
              </div>
            </div>
          </div>
          
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-top: 20px;">
            <h3 style="color: #1f2937; font-size: 18px; margin-bottom: 12px;">🎯 Nächste Schritte</h3>
            <ul style="color: #4b5563; line-height: 1.6; margin: 0; padding-left: 20px;">
              <li>Implementierung der wichtigsten Empfehlungen</li>
              <li>Regelmäßige Überwachung der KI-Sichtbarkeit</li>
              <li>Content-Optimierung für KI-Algorithmen</li>
              <li>Technische SEO-Verbesserungen</li>
            </ul>
          </div>
        </div>
      ` : ''}
      
      <div style="margin-top: 40px; padding: 20px; background: linear-gradient(135deg, #f8fafc, #f1f5f9); border-radius: 8px; border: 1px solid #e2e8f0;">
        <h3 style="color: #1f2937; font-size: 16px; margin-bottom: 8px;">ℹ️ Über diese Analyse</h3>
        <p style="color: #6b7280; font-size: 12px; line-height: 1.5; margin: 0;">
          Diese KI-Sichtbarkeitsanalyse wurde mit der AI Visibility App durchgeführt. 
          Die Analyse bewertet Ihre Website hinsichtlich ihrer Optimierung für KI-gestützte Suchmaschinen und Assistenten.
        </p>
      </div>
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 12px; text-align: center;">
          🚀 Erstellt mit AI Visibility App - KI-gestützte Sichtbarkeitsanalyse
        </p>
      </div>
    `;

    document.body.appendChild(reportDiv);

    // Convert to PDF
    html2canvas(reportDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download the PDF
      const fileName = `analyse-${analysis.customerName.replace(/\s+/g, '-').toLowerCase()}-${analysis.date}.pdf`;
      pdf.save(fileName);

      // Clean up
      document.body.removeChild(reportDiv);
      
      alert('Report wurde erfolgreich als PDF exportiert!');
    }).catch(error => {
      console.error('Export error:', error);
      alert('Fehler beim Exportieren des Reports.');
      document.body.removeChild(reportDiv);
    });
  };

  const handleDeleteAnalysis = (id: number) => {
    // Remove failed analysis from history
    const updatedHistory = mockHistory.filter(item => item.id !== id);
    // In a real app, this would update the database
    console.log(`Deleted analysis with ID: ${id}`);
    alert('Fehlgeschlagene Analyse wurde aus der Historie entfernt.');
    // Force re-render by updating state (in real app, this would be state management)
    window.location.reload();
  };

  const handleDeleteAllFailed = () => {
    const failedCount = mockHistory.filter(item => item.status === 'failed').length;
    if (failedCount === 0) {
      alert('Keine fehlgeschlagenen Analysen vorhanden.');
      return;
    }
    
    if (confirm(`Möchten Sie alle ${failedCount} fehlgeschlagenen Analysen aus der Historie entfernen?`)) {
      // In a real app, this would update the database
      console.log(`Deleted all failed analyses`);
      alert('Alle fehlgeschlagenen Analysen wurden aus der Historie entfernt.');
      // Force re-render by updating state (in real app, this would be state management)
      window.location.reload();
    }
  };

  const handleExportAllCompleted = () => {
    const completedAnalyses = mockHistory.filter(item => item.status === 'completed');
    if (completedAnalyses.length === 0) {
      alert('Keine abgeschlossenen Analysen zum Exportieren vorhanden.');
      return;
    }

    // Create a comprehensive report for all completed analyses
    const reportDiv = document.createElement('div');
    reportDiv.style.position = 'absolute';
    reportDiv.style.left = '-9999px';
    reportDiv.style.top = '0';
    reportDiv.style.width = '800px';
    reportDiv.style.padding = '40px';
    reportDiv.style.backgroundColor = 'white';
    reportDiv.style.fontFamily = 'Arial, sans-serif';
    
    const analysesHtml = completedAnalyses.map(analysis => `
      <div style="margin-bottom: 30px; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
        <h3 style="color: #1f2937; font-size: 20px; margin-bottom: 10px;">${analysis.customerName} - ${analysis.customerCompany}</h3>
        <p style="color: #6b7280; margin-bottom: 10px;"><strong>URL:</strong> ${analysis.url}</p>
        <p style="color: #6b7280; margin-bottom: 10px;"><strong>Datum:</strong> ${new Date(analysis.date).toLocaleDateString('de-DE')}</p>
        <div style="display: flex; gap: 15px;">
          <div style="flex: 1; text-align: center; padding: 15px; background-color: #f9fafb; border-radius: 6px;">
            <div style="font-size: 24px; font-weight: bold; color: ${getScoreColor(analysis.score).replace('text-', '').replace('-600', '') === 'green' ? '#059669' : '#d97706'};">
              ${analysis.score}/100
            </div>
            <div style="color: #6b7280; font-size: 12px;">Score</div>
          </div>
          <div style="flex: 1; text-align: center; padding: 15px; background-color: #f9fafb; border-radius: 6px;">
            <div style="font-size: 24px; font-weight: bold; color: #2563eb;">
              ${analysis.recommendations}
            </div>
            <div style="color: #6b7280; font-size: 12px;">Empfehlungen</div>
          </div>
        </div>
      </div>
    `).join('');

    reportDiv.innerHTML = `
      <div style="text-align: center; margin-bottom: 40px;">
        <h1 style="color: #1f2937; font-size: 32px; margin-bottom: 10px;">KI-Sichtbarkeitsanalyse - Übersicht</h1>
        <p style="color: #6b7280; font-size: 16px;">Alle abgeschlossenen Analysen - Erstellt am ${new Date().toLocaleDateString('de-DE')}</p>
        <p style="color: #6b7280; font-size: 14px;">Anzahl Analysen: ${completedAnalyses.length}</p>
      </div>
      
      ${analysesHtml}
      
      <div style="margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb;">
        <p style="color: #6b7280; font-size: 12px; text-align: center;">
          Erstellt mit AI Visibility App - KI-gestützte Sichtbarkeitsanalyse
        </p>
      </div>
    `;

    document.body.appendChild(reportDiv);

    // Convert to PDF
    html2canvas(reportDiv, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff'
    }).then(canvas => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;

      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      // Download the PDF
      const fileName = `alle-analysen-${new Date().toISOString().split('T')[0]}.pdf`;
      pdf.save(fileName);

      // Clean up
      document.body.removeChild(reportDiv);
      
      alert(`Alle ${completedAnalyses.length} abgeschlossenen Analysen wurden erfolgreich exportiert!`);
    }).catch(error => {
      console.error('Export error:', error);
      alert('Fehler beim Exportieren der Analysen.');
      document.body.removeChild(reportDiv);
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in-up">
        <div className="inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium mb-6">
          <span>📊</span>
          <span>Analyse-Historie</span>
        </div>
        <h2 className="text-5xl font-bold text-gray-900 mb-6 leading-tight">
          Ihre{' '}
          <span className="text-gradient">Analyse-Historie</span>
        </h2>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          Überblicken Sie alle durchgeführten KI-Sichtbarkeitsanalysen und deren Ergebnisse.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-blue-600 mb-2">{mockHistory.length}</div>
          <div className="text-sm text-gray-600">Gesamtanalysen</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-green-600 mb-2">
            {mockHistory.filter(h => h.status === 'completed').length}
          </div>
          <div className="text-sm text-gray-600">Abgeschlossen</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-yellow-600 mb-2">
            {mockHistory.filter(h => h.status === 'in-progress').length}
          </div>
          <div className="text-sm text-gray-600">In Bearbeitung</div>
        </div>
        <div className="card p-6 text-center">
          <div className="text-3xl font-bold text-red-600 mb-2">
            {mockHistory.filter(h => h.status === 'failed').length}
          </div>
          <div className="text-sm text-gray-600">Fehlgeschlagen</div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="card p-6 mb-8">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Suchen Sie nach URL, Kunde oder Unternehmen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-modern"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'completed', 'in-progress', 'failed'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setSelectedFilter(filter)}
                className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                  selectedFilter === filter
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {filter === 'all' ? 'Alle' : 
                 filter === 'completed' ? 'Abgeschlossen' :
                 filter === 'in-progress' ? 'In Bearbeitung' : 'Fehlgeschlagen'}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-gray-200 flex gap-3">
          {mockHistory.filter(h => h.status === 'failed').length > 0 && (
            <button
              onClick={handleDeleteAllFailed}
              className="btn-secondary text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
            >
              🗑️ Alle fehlgeschlagenen Analysen löschen
            </button>
          )}
          {mockHistory.filter(h => h.status === 'completed').length > 0 && (
            <button
              onClick={handleExportAllCompleted}
              className="btn-secondary text-blue-600 hover:text-blue-700 border-blue-200 hover:border-blue-300"
            >
              📄 Alle abgeschlossenen Analysen exportieren
            </button>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">URL</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Kunde</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Datum</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Score</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Empfehlungen</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Aktionen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredHistory.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                      {item.url}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.customerName}</div>
                      <div className="text-sm text-gray-500">{item.customerCompany}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(item.date).toLocaleDateString('de-DE')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                      {getStatusText(item.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {item.score > 0 ? (
                      <span className={`text-lg font-bold ${getScoreColor(item.score)}`}>
                        {item.score}/100
                      </span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {item.recommendations > 0 ? (
                      <span className="text-sm font-medium text-gray-900">{item.recommendations}</span>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewDetails(item)}
                        className="btn-ghost text-sm"
                      >
                        Details
                      </button>
                      {item.status === 'completed' && (
                        <>
                          <button
                            onClick={() => handleRerunAnalysis(item.id)}
                            className="btn-ghost text-sm"
                          >
                            Neu starten
                          </button>
                          <button
                            onClick={() => handleExportReport(item.id)}
                            className="btn-ghost text-sm"
                          >
                            Export
                          </button>
                        </>
                      )}
                      {item.status === 'failed' && (
                        <button
                          onClick={() => handleDeleteAnalysis(item.id)}
                          className="btn-ghost text-sm text-red-600 hover:text-red-700"
                        >
                          Löschen
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analysis Details Modal */}
      {selectedAnalysis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Analyse-Details</h3>
                <button
                  onClick={handleCloseDetails}
                  className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                  ×
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">URL</h4>
                    <p className="text-gray-900">{selectedAnalysis.url}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Status</h4>
                    <span className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedAnalysis.status)}`}>
                      {getStatusText(selectedAnalysis.status)}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Kunde</h4>
                    <p className="text-gray-900">{selectedAnalysis.customerName}</p>
                    <p className="text-gray-500 text-sm">{selectedAnalysis.customerCompany}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Datum</h4>
                    <p className="text-gray-900">{new Date(selectedAnalysis.date).toLocaleDateString('de-DE')}</p>
                  </div>
                </div>

                {selectedAnalysis.status === 'completed' && (
                  <div className="border-t pt-6">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">Ergebnisse</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="card p-6">
                        <div className="text-center">
                          <div className={`text-4xl font-bold mb-2 ${getScoreColor(selectedAnalysis.score)}`}>
                            {selectedAnalysis.score}/100
                          </div>
                          <div className="text-sm text-gray-600">KI-Sichtbarkeits-Score</div>
                        </div>
                      </div>
                      <div className="card p-6">
                        <div className="text-center">
                          <div className="text-4xl font-bold text-blue-600 mb-2">
                            {selectedAnalysis.recommendations}
                          </div>
                          <div className="text-sm text-gray-600">Empfehlungen</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <button
                    onClick={handleCloseDetails}
                    className="btn-secondary"
                  >
                    Schließen
                  </button>
                  {selectedAnalysis.status === 'completed' && (
                    <button
                      onClick={() => handleExportReport(selectedAnalysis.id)}
                      className="btn-primary"
                    >
                      Report exportieren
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