'use client';

import { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';

import { 
  getCustomers, 
  createCustomer, 
  updateCustomer, 
  deleteCustomer,
  getAnalyses,
  createAnalysis,
  getCopilotChats,
  createCopilotChat,
  updateCopilotChat,
  type Customer as AirtableCustomer,
  type Analysis as AirtableAnalysis,
  type CopilotChat as AirtableCopilotChat
} from '../lib/airtable';
import { 
  sendMessageToClaude, 
  QUICK_ACTIONS,
  type ClaudeRequest 
} from '../lib/claude';

interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  website: string;
  status: 'active' | 'inactive' | 'prospect';
  notes: string;
  createdAt: string;
}

interface AnalysisHistory {
  id: string;
  customerName: string;
  website: string;
  result: string;
  date: string;
}

export default function Home() {
  const [currentPage, setCurrentPage] = useState<'home' | 'customers' | 'history' | 'copilot'>('home');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisHistory[]>([]);
  const [filteredHistory, setFilteredHistory] = useState<AnalysisHistory[]>([]);
  const [historySearchTerm, setHistorySearchTerm] = useState('');
  const [historyDateFilter, setHistoryDateFilter] = useState<string>('all');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [quickAnalysisUrl, setQuickAnalysisUrl] = useState('');
  const [copilotMessages, setCopilotMessages] = useState<Array<{id: string, type: 'user' | 'assistant', content: string, timestamp: string}>>([]);
  const [copilotInput, setCopilotInput] = useState('');
  const [copilotLoading, setCopilotLoading] = useState(false);
  const [selectedAnalysisForCopilot, setSelectedAnalysisForCopilot] = useState<string>('');
  
  // Vergleichsfunktion States
  const [showComparisonModal, setShowComparisonModal] = useState(false);
  const [comparisonUrls, setComparisonUrls] = useState({ website1: '', website2: '' });
  const [comparisonLoading, setComparisonLoading] = useState(false);
  const [comparisonResults, setComparisonResults] = useState<{website1: any, website2: any} | null>(null);
  const [comparisonType, setComparisonType] = useState<'urls' | 'customers'>('urls');
  
  // Kunden-Vergleich States
  const [showCustomerComparisonModal, setShowCustomerComparisonModal] = useState(false);
  const [selectedCustomersForComparison, setSelectedCustomersForComparison] = useState<string[]>([]);
  const [customerComparisonLoading, setCustomerComparisonLoading] = useState(false);
  const [customerComparisonResults, setCustomerComparisonResults] = useState<{customer1: any, customer2: any} | null>(null);
  
  // History detail view states
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<AnalysisHistory | null>(null);
  const [showHistoryDetailModal, setShowHistoryDetailModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    website: '',
    status: 'prospect' as 'active' | 'inactive' | 'prospect',
    notes: ''
  });

  // Load data from Airtable on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load customers from Airtable
        const airtableCustomers = await getCustomers();
        const convertedCustomers: Customer[] = airtableCustomers.map(c => ({
          id: c.id,
          name: c.name,
          email: '', // Airtable doesn't have email field
          company: c.firma,
          website: c.website,
          status: c.status === 'Aktiv' ? 'active' : c.status === 'Inaktiv' ? 'inactive' : 'prospect',
          notes: '', // Airtable doesn't have notes field
          createdAt: c.created_at
        }));
        setCustomers(convertedCustomers);

        // Load analyses from Airtable
        const airtableAnalyses = await getAnalyses();
        const convertedHistory: AnalysisHistory[] = airtableAnalyses.map(a => ({
          id: a.id,
          customerName: customers.find(c => c.id === a.customer_id)?.name || 'Unknown',
          website: a.url,
          result: a.analysis_data,
          date: a.created_at
        }));
        setAnalysisHistory(convertedHistory);

        // Load copilot chats from Airtable
        const airtableChats = await getCopilotChats();
        if (airtableChats.length > 0) {
          const lastChat = airtableChats[airtableChats.length - 1];
          try {
            const messages = JSON.parse(lastChat.messages);
            setCopilotMessages(messages);
          } catch (e) {
            console.error('Error parsing copilot messages:', e);
          }
        }
      } catch (error) {
        console.error('Error loading data from Airtable:', error);
        // Fallback to localStorage if Airtable fails
        const savedCustomers = localStorage.getItem('customers');
        const savedHistory = localStorage.getItem('analysisHistory');
        const savedCopilotMessages = localStorage.getItem('copilotMessages');
        
        if (savedCustomers) {
          setCustomers(JSON.parse(savedCustomers));
        }
        if (savedHistory) {
          setAnalysisHistory(JSON.parse(savedHistory));
        }
        if (savedCopilotMessages) {
          setCopilotMessages(JSON.parse(savedCopilotMessages));
        }
      }
    };

    loadData();
  }, []);

  // Filter customers based on search and status
  useEffect(() => {
    let filtered = customers;

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.company.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(customer => customer.status === statusFilter);
    }

    setFilteredCustomers(filtered);
  }, [customers, searchTerm, statusFilter]);

  // Filter history based on search and date
  useEffect(() => {
    let filtered = analysisHistory;

    // Filter out error analyses
    filtered = filtered.filter(item => {
      const result = item.result.toLowerCase();
      return !result.includes('❌ fehler') && 
             !result.includes('⚠️ keine analyse') && 
             !result.includes('keine analyse empfangen') &&
             !result.includes('fehler bei der analyse') &&
             !result.includes('claude api temporarily unavailable') &&
             !result.includes('fallback: detaillierte simulierte analyse') &&
             !result.includes('claude api not available');
    });

    if (historySearchTerm) {
      filtered = filtered.filter(item =>
        item.customerName.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
        item.website.toLowerCase().includes(historySearchTerm.toLowerCase()) ||
        item.result.toLowerCase().includes(historySearchTerm.toLowerCase())
      );
    }

    if (historyDateFilter !== 'all') {
      const today = new Date();
      const filterDate = new Date();
      
      switch (historyDateFilter) {
        case 'today':
          filtered = filtered.filter(item => {
            const itemDate = new Date(item.date);
            return itemDate.toDateString() === today.toDateString();
          });
          break;
        case 'week':
          filterDate.setDate(today.getDate() - 7);
          filtered = filtered.filter(item => new Date(item.date) >= filterDate);
          break;
        case 'month':
          filterDate.setMonth(today.getMonth() - 1);
          filtered = filtered.filter(item => new Date(item.date) >= filterDate);
          break;
        case 'year':
          filterDate.setFullYear(today.getFullYear() - 1);
          filtered = filtered.filter(item => new Date(item.date) >= filterDate);
          break;
        case 'custom':
          if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            end.setHours(23, 59, 59); // End of day
            filtered = filtered.filter(item => {
              const itemDate = new Date(item.date);
              return itemDate >= start && itemDate <= end;
            });
          }
          break;
      }
    }

    setFilteredHistory(filtered);
  }, [analysisHistory, historySearchTerm, historyDateFilter, startDate, endDate]);

  const saveCustomers = (newCustomers: Customer[]) => {
    setCustomers(newCustomers);
    localStorage.setItem('customers', JSON.stringify(newCustomers));
  };

  const saveHistory = (newHistory: AnalysisHistory[]) => {
    setAnalysisHistory(newHistory);
    localStorage.setItem('analysisHistory', JSON.stringify(newHistory));
  };



  const saveCopilotMessages = (newMessages: Array<{id: string, type: 'user' | 'assistant', content: string, timestamp: string}>) => {
    setCopilotMessages(newMessages);
    localStorage.setItem('copilotMessages', JSON.stringify(newMessages));
  };

  const handleAddCustomer = async () => {
    if (!formData.name || !formData.website) return;

    try {
      const newCustomer = await createCustomer({
        name: formData.name,
        website: formData.website,
        firma: formData.company,
        status: formData.status === 'active' ? 'Aktiv' : formData.status === 'inactive' ? 'Inaktiv' : 'Prospekt'
      });

      const convertedCustomer: Customer = {
        id: newCustomer.id,
        name: newCustomer.name,
        email: formData.email,
        company: newCustomer.firma,
        website: newCustomer.website,
        status: newCustomer.status === 'Aktiv' ? 'active' : newCustomer.status === 'Inaktiv' ? 'inactive' : 'prospect',
        notes: formData.notes,
        createdAt: newCustomer.created_at
      };

      const updatedCustomers = [...customers, convertedCustomer];
      setCustomers(updatedCustomers);
      setFormData({
        name: '',
        email: '',
        company: '',
        website: '',
        status: 'prospect',
        notes: ''
      });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding customer:', error);
      // Fallback to localStorage
      const newCustomer: Customer = {
        id: Date.now().toString(),
        ...formData,
        createdAt: new Date().toISOString()
      };

      saveCustomers([...customers, newCustomer]);
      setFormData({
        name: '',
        email: '',
        company: '',
        website: '',
        status: 'prospect',
        notes: ''
      });
      setShowAddModal(false);
    }
  };

  const handleEditCustomer = async () => {
    if (!editingCustomer) return;

    try {
      await updateCustomer({
        id: editingCustomer.id,
        name: editingCustomer.name,
        website: editingCustomer.website,
        firma: editingCustomer.company,
        status: editingCustomer.status === 'active' ? 'Aktiv' : editingCustomer.status === 'inactive' ? 'Inaktiv' : 'Prospekt',
        created_at: editingCustomer.createdAt,
        updated_at: new Date().toISOString()
      });

      const updatedCustomers = customers.map(customer =>
        customer.id === editingCustomer.id ? editingCustomer : customer
      );
      setCustomers(updatedCustomers);
      setEditingCustomer(null);
    } catch (error) {
      console.error('Error updating customer:', error);
      // Fallback to localStorage
      const updatedCustomers = customers.map(customer =>
        customer.id === editingCustomer.id ? editingCustomer : customer
      );
      saveCustomers(updatedCustomers);
      setEditingCustomer(null);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (confirm('Möchtest du diesen Kunden wirklich löschen?')) {
      try {
        await deleteCustomer(id);
        const updatedCustomers = customers.filter(customer => customer.id !== id);
        setCustomers(updatedCustomers);
      } catch (error) {
        console.error('Error deleting customer:', error);
        // Fallback to localStorage
        const updatedCustomers = customers.filter(customer => customer.id !== id);
        saveCustomers(updatedCustomers);
      }
    }
  };

  const handleAnalyzeCustomer = async (customer: Customer) => {
    setSelectedCustomer(customer);
    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: customer.website,
          customerName: customer.name,
          customerCompany: customer.company
        }),
      });

      const data = await res.json();
      
      if (data?.resultText && !data.resultText.toLowerCase().includes('claude api temporarily unavailable') && !data.resultText.toLowerCase().includes('fallback: detaillierte simulierte analyse')) {
        setAnalysisResult(data.resultText);
        
        // Save to Airtable
        try {
          await createAnalysis({
            customer_id: customer.id,
            url: customer.website,
            analysis_data: data.resultText,
            status: 'Completed'
          });
        } catch (error) {
          console.error('Error saving analysis to Airtable:', error);
        }

        // Save to history only if it's a successful analysis
        const newHistoryItem: AnalysisHistory = {
          id: Date.now().toString(),
          customerName: customer.name,
          website: customer.website,
          result: data.resultText,
          date: new Date().toISOString()
        };
        saveHistory([newHistoryItem, ...analysisHistory]);
      } else {
        setAnalysisResult('⚠️ Keine Analyse empfangen.');
      }
    } catch (error) {
      console.error('Fehler bei der Analyse:', error);
      setAnalysisResult('❌ Fehler bei der Analyse.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAnalysis = async () => {
    if (!quickAnalysisUrl.trim()) return;
    
    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          url: quickAnalysisUrl,
          customerName: 'Schnellanalyse',
          customerCompany: 'Direkte Analyse'
        }),
      });

      const data = await res.json();
      
      if (data?.resultText && !data.resultText.toLowerCase().includes('claude api temporarily unavailable') && !data.resultText.toLowerCase().includes('fallback: detaillierte simulierte analyse')) {
        setAnalysisResult(data.resultText);
        
        // Save to history only if it's a successful analysis (no customer ID for quick analysis)
        const newHistoryItem: AnalysisHistory = {
          id: Date.now().toString(),
          customerName: 'Schnellanalyse',
          website: quickAnalysisUrl,
          result: data.resultText,
          date: new Date().toISOString()
        };
        saveHistory([newHistoryItem, ...analysisHistory]);
      } else {
        setAnalysisResult('⚠️ Keine Analyse empfangen.');
      }
    } catch (error) {
      console.error('Fehler bei der Analyse:', error);
      setAnalysisResult('❌ Fehler bei der Analyse.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = (historyItem?: AnalysisHistory) => {
    const analysisContent = historyItem ? historyItem.result : analysisResult;
    if (!analysisContent) return;

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const margin = 15;
    const maxWidth = 180;

    // Header
    doc.setFillColor(17, 24, 39); // Gray-900
    doc.rect(0, 0, 210, 40, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(24);
    doc.text('KI-Sichtbarkeitsanalyse', margin, 25);
    
    // Customer info
    doc.setFontSize(12);
    if (historyItem) {
      doc.text(`Kunde: ${historyItem.customerName}`, margin, 50);
      doc.text(`Website: ${historyItem.website}`, margin, 57);
      doc.text(`Datum: ${new Date(historyItem.date).toLocaleDateString('de-DE')}`, margin, 64);
      doc.text(`Zeit: ${new Date(historyItem.date).toLocaleTimeString('de-DE')}`, margin, 71);
    } else if (selectedCustomer) {
      doc.text(`Kunde: ${selectedCustomer.name}`, margin, 50);
      doc.text(`Firma: ${selectedCustomer.company}`, margin, 57);
      doc.text(`Website: ${selectedCustomer.website}`, margin, 64);
      doc.text(`Datum: ${new Date().toLocaleDateString('de-DE')}`, margin, 71);
      doc.text(`Zeit: ${new Date().toLocaleTimeString('de-DE')}`, margin, 78);
    } else {
      doc.text(`Website: ${quickAnalysisUrl}`, margin, 50);
      doc.text(`Analyse-Typ: Schnellanalyse`, margin, 57);
      doc.text(`Datum: ${new Date().toLocaleDateString('de-DE')}`, margin, 64);
      doc.text(`Zeit: ${new Date().toLocaleTimeString('de-DE')}`, margin, 71);
    }

    // Analysis content
    doc.setTextColor(17, 24, 39);
    doc.setFont('Helvetica');
    doc.setFontSize(10);
    
    // Split text and handle long content
    const lines = doc.splitTextToSize(analysisContent, maxWidth);
    let yPosition = historyItem ? 85 : (selectedCustomer ? 95 : 88);
    
    // Add content with proper spacing
    for (let i = 0; i < lines.length; i++) {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      doc.text(lines[i], margin, yPosition);
      yPosition += 5;
    }

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(107, 114, 128);
      doc.text(`Seite ${i} von ${pageCount}`, margin, 290);
      doc.text(`Erstellt mit KI-Sichtbarkeitsanalyse Tool`, 210 - margin - 60, 290);
    }

    // Save with appropriate filename
    const filename = historyItem 
      ? `ki-analyse-${historyItem.customerName}-${new Date(historyItem.date).toISOString().split('T')[0]}.pdf`
      : selectedCustomer 
        ? `ki-analyse-${selectedCustomer.name}-${new Date().toISOString().split('T')[0]}.pdf`
        : `ki-analyse-${quickAnalysisUrl.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.pdf`;
    
    doc.save(filename);
  };

  const handleExportPPTX = async (historyItem?: AnalysisHistory) => {
    try {
      const analysisContent = historyItem ? historyItem.result : analysisResult;
      if (!analysisContent) {
        alert('Keine Analyse-Daten gefunden.');
        return;
      }

      // Get customer info
      const customerName = historyItem ? historyItem.customerName : (selectedCustomer ? selectedCustomer.name : 'Schnellanalyse');
      const website = historyItem ? historyItem.website : (selectedCustomer ? selectedCustomer.website : quickAnalysisUrl);

      // Call server-side PowerPoint generation API
      const response = await fetch('/api/export/pptx', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          analysisContent,
          customerName,
          website,
          historyItem
        }),
      });

      if (!response.ok) {
        throw new Error('PowerPoint-Generierung fehlgeschlagen');
      }

      // Get the file blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = response.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'ki-analyse.pptx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      console.error('PowerPoint export error:', error);
      alert('Fehler beim PowerPoint Export. Bitte versuchen Sie es später erneut oder verwenden Sie den PDF Export.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-red-500';
      case 'prospect': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active': return 'Aktiv';
      case 'inactive': return 'Inaktiv';
      case 'prospect': return 'Interessent';
      default: return status;
    }
  };

  const handleCopilotMessage = async () => {
    if (!copilotInput.trim()) return;
    
    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: copilotInput,
      timestamp: new Date().toISOString()
    };
    
    const newMessages = [...copilotMessages, userMessage];
    setCopilotMessages(newMessages);
    saveCopilotMessages(newMessages);
    setCopilotInput('');
    setCopilotLoading(true);

    try {
      // Get analysis context if available
      let analysisContext = '';
      let customerName = '';
      let website = '';
      
      if (selectedAnalysisForCopilot) {
        const selectedCustomer = customers.find(c => c.name === selectedAnalysisForCopilot);
        if (selectedCustomer) {
          customerName = selectedCustomer.name;
          website = selectedCustomer.website;
          
          // Find the latest analysis for this customer
          const customerAnalyses = analysisHistory.filter(h => h.customerName === selectedCustomer.name);
          if (customerAnalyses.length > 0) {
            analysisContext = customerAnalyses[0].result;
          }
        }
      }

      // Call Claude API
      const claudeRequest: ClaudeRequest = {
        message: copilotInput,
        analysisContext,
        customerName,
        website,
        action: 'general'
      };

      const claudeResponse = await sendMessageToClaude(claudeRequest);
      
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: claudeResponse.response,
        timestamp: new Date().toISOString()
      };

      const updatedMessages = [...newMessages, assistantMessage];
      setCopilotMessages(updatedMessages);
      saveCopilotMessages(updatedMessages);

      // Save to Airtable if we have a selected customer
      if (selectedAnalysisForCopilot) {
        const selectedCustomer = customers.find(c => c.name === selectedAnalysisForCopilot);
        if (selectedCustomer) {
          try {
            await createCopilotChat({
              customer_id: selectedCustomer.id,
              messages: JSON.stringify(updatedMessages)
            });
          } catch (error) {
            console.error('Error saving copilot chat to Airtable:', error);
          }
        }
      }
    } catch (error) {
      console.error('Error calling Claude:', error);
      // Fallback response
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: 'Entschuldigung, ich kann momentan nicht antworten. Bitte versuche es später erneut.',
        timestamp: new Date().toISOString()
      };
      const updatedMessages = [...newMessages, assistantMessage];
      setCopilotMessages(updatedMessages);
      saveCopilotMessages(updatedMessages);
    } finally {
      setCopilotLoading(false);
    }
  };

  const handleNavigateToCopilot = async (analysisResult?: string, customerName?: string, website?: string) => {
    // Set the analysis context if provided
    if (analysisResult && customerName) {
      setSelectedAnalysisForCopilot(customerName);
      
      // Create an automatic welcome message
      const welcomeMessage = {
        id: Date.now().toString(),
        type: 'assistant' as const,
        content: `Hallo! Ich sehe, dass Sie gerade eine KI-Sichtbarkeitsanalyse für ${customerName} (${website}) durchgeführt haben. 

Ich bin Ihr KI-Copilot und helfe Ihnen dabei, die Analyse-Ergebnisse zu verstehen und umzusetzen.

**Was kann ich für Sie tun?**
• Die wichtigsten Verbesserungspunkte erklären
• Konkrete Umsetzungsschritte vorschlagen
• Prioritäten für die Optimierung setzen
• Code-Beispiele und Tools empfehlen
• Zeitplan und Budget planen

Stellen Sie mir einfach Ihre Fragen zur Analyse oder nutzen Sie die Schnellaktionen rechts!`,
        timestamp: new Date().toISOString()
      };

      // Add the welcome message to the chat
      const newMessages = [welcomeMessage];
      setCopilotMessages(newMessages);
      saveCopilotMessages(newMessages);

      // Save to Airtable if we have customer info
      if (customerName) {
        const selectedCustomer = customers.find(c => c.name === customerName);
        if (selectedCustomer) {
          try {
            await createCopilotChat({
              customer_id: selectedCustomer.id,
              messages: JSON.stringify(newMessages)
            });
          } catch (error) {
            console.error('Error saving copilot chat to Airtable:', error);
          }
        }
      }
    }

    // Navigate to copilot page
    setCurrentPage('copilot');
  };

  const handleQuickAction = async (action: keyof typeof QUICK_ACTIONS) => {
    // Try to get customer from selectedAnalysisForCopilot or from current context
    let selectedCustomer = null;
    let analysisContext = '';
    
    if (selectedAnalysisForCopilot) {
      selectedCustomer = customers.find(c => c.name === selectedAnalysisForCopilot);
    }
    
    // If no customer found, try to get from current analysis context
    if (!selectedCustomer && analysisResult) {
      // For quick analysis, use the current analysis result
      analysisContext = analysisResult;
      selectedCustomer = { 
        id: 'quick-analysis', 
        name: 'Schnellanalyse', 
        website: quickAnalysisUrl,
        email: '',
        company: '',
        status: 'active' as const,
        notes: '',
        createdAt: new Date().toISOString()
      };
    }
    
    if (!selectedCustomer) {
      alert('Bitte führen Sie zuerst eine Analyse durch oder wählen Sie eine Analyse aus dem Dropdown aus.');
      return;
    }

    // Get analysis context if not already set
    if (!analysisContext) {
      const customerAnalyses = analysisHistory.filter(h => h.customerName === selectedCustomer.name);
      if (customerAnalyses.length > 0) {
        analysisContext = customerAnalyses[0].result;
      } else if (analysisResult) {
        analysisContext = analysisResult;
      }
    }
    
    if (!analysisContext) {
      alert('Keine Analyse für diesen Kunden gefunden.');
      return;
    }

    const quickAction = QUICK_ACTIONS[action];

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: quickAction.prompt,
      timestamp: new Date().toISOString()
    };

    const newMessages = [...copilotMessages, userMessage];
    setCopilotMessages(newMessages);
    saveCopilotMessages(newMessages);
    setCopilotLoading(true);

    try {
      // Call Claude API with specific action
      const claudeRequest: ClaudeRequest = {
        message: quickAction.prompt,
        analysisContext,
        customerName: selectedCustomer.name,
        website: selectedCustomer.website,
        action
      };

      const claudeResponse = await sendMessageToClaude(claudeRequest);
      
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: claudeResponse.response,
        timestamp: new Date().toISOString()
      };

      const updatedMessages = [...newMessages, assistantMessage];
      setCopilotMessages(updatedMessages);
      saveCopilotMessages(updatedMessages);

      // Save to Airtable
      try {
        await createCopilotChat({
          customer_id: selectedCustomer.id,
          messages: JSON.stringify(updatedMessages)
        });
      } catch (error) {
        console.error('Error saving copilot chat to Airtable:', error);
      }
    } catch (error) {
      console.error('Error calling Claude:', error);
      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        type: 'assistant' as const,
        content: 'Entschuldigung, ich kann momentan nicht antworten. Bitte versuche es später erneut.',
        timestamp: new Date().toISOString()
      };
      const updatedMessages = [...newMessages, assistantMessage];
      setCopilotMessages(updatedMessages);
      saveCopilotMessages(updatedMessages);
    } finally {
      setCopilotLoading(false);
    }
  };

  const generateEmbedCode = (customerId: string) => {
    const embedCode = `
<!-- KI-Copilot Chat Widget -->
<div id="ki-copilot-widget" style="position: fixed; bottom: 20px; right: 20px; z-index: 1000; display: none;">
  <div style="background: white; border: 1px solid #e5e7eb; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); width: 350px; max-height: 500px;">
    <div style="background: #3b82f6; color: white; padding: 12px 16px; border-radius: 8px 8px 0 0; font-weight: 600; display: flex; justify-content: space-between; align-items: center;">
      <span>🤖 KI-Support</span>
      <button onclick="toggleCopilotWidget()" style="background: none; border: none; color: white; cursor: pointer; font-size: 18px;">×</button>
    </div>
    <div id="copilot-chat" style="height: 300px; overflow-y: auto; padding: 16px; background: #f9fafb;">
      <div style="text-align: center; color: #6b7280; font-size: 14px;">
        Starte eine Konversation mit dem KI-Assistenten...
      </div>
    </div>
    <div style="padding: 12px; border-top: 1px solid #e5e7eb;">
      <input type="text" id="copilot-input" placeholder="Nachricht eingeben..." 
             style="width: 100%; padding: 8px 12px; border: 1px solid #d1d5db; border-radius: 4px; font-size: 14px;">
    </div>
  </div>
</div>

<button onclick="toggleCopilotWidget()" 
        style="position: fixed; bottom: 20px; right: 20px; background: #3b82f6; color: white; border: none; border-radius: 50%; width: 60px; height: 60px; font-size: 24px; cursor: pointer; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); z-index: 999;">
  🤖
</button>

<script>
function toggleCopilotWidget() {
  const widget = document.getElementById('ki-copilot-widget');
  if (widget.style.display === 'none') {
    widget.style.display = 'block';
  } else {
    widget.style.display = 'none';
  }
}

// Nur für Website-Inhaber sichtbar (kann über IP oder Session erweitert werden)
document.addEventListener('DOMContentLoaded', function() {
  // Hier könnte eine Authentifizierung erfolgen
  console.log('KI-Copilot Widget geladen');
});
</script>`;
    
    return embedCode;
  };

  const handleWebsiteComparison = async () => {
    let website1 = '';
    let website2 = '';

    if (comparisonType === 'urls') {
      if (!comparisonUrls.website1.trim() || !comparisonUrls.website2.trim()) {
        alert('Bitte geben Sie beide Website-URLs ein.');
        return;
      }
      website1 = comparisonUrls.website1;
      website2 = comparisonUrls.website2;
    } else if (comparisonType === 'customers') {
      if (selectedCustomersForComparison.length !== 2) {
        alert('Bitte wählen Sie genau 2 Kunden für den Vergleich aus.');
        return;
      }
      const customer1 = customers.find(c => c.id === selectedCustomersForComparison[0]);
      const customer2 = customers.find(c => c.id === selectedCustomersForComparison[1]);
      
      if (!customer1 || !customer2) {
        alert('Fehler beim Laden der Kundendaten.');
        return;
      }
      website1 = customer1.website;
      website2 = customer2.website;
    }

    setComparisonLoading(true);
    try {
      // Analysiere beide Websites parallel
      const [result1, result2] = await Promise.all([
        fetch('/api/analyse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: website1 })
        }).then(res => res.json()),
        fetch('/api/analyse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: website2 })
        }).then(res => res.json())
      ]);

      setComparisonResults({ website1: result1, website2: result2 });
    } catch (error) {
      console.error('Fehler beim Vergleich:', error);
      alert('Fehler beim Vergleich der Websites. Bitte versuchen Sie es erneut.');
    } finally {
      setComparisonLoading(false);
    }
  };

  const handleCustomerComparison = async () => {
    if (selectedCustomersForComparison.length !== 2) {
      alert('Bitte wählen Sie genau 2 Kunden für den Vergleich aus.');
      return;
    }

    setCustomerComparisonLoading(true);
    try {
      const customer1 = customers.find(c => c.id === selectedCustomersForComparison[0]);
      const customer2 = customers.find(c => c.id === selectedCustomersForComparison[1]);

      if (!customer1 || !customer2) {
        alert('Fehler beim Laden der Kundendaten.');
        return;
      }

      // Analysiere beide Kunden-Websites parallel
      const [result1, result2] = await Promise.all([
        fetch('/api/analyse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: customer1.website })
        }).then(res => res.json()),
        fetch('/api/analyse', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: customer2.website })
        }).then(res => res.json())
      ]);

      setCustomerComparisonResults({ 
        customer1: { ...result1, customer: customer1 }, 
        customer2: { ...result2, customer: customer2 } 
      });
    } catch (error) {
      console.error('Fehler beim Kunden-Vergleich:', error);
      alert('Fehler beim Vergleich der Kunden-Websites. Bitte versuchen Sie es erneut.');
    } finally {
      setCustomerComparisonLoading(false);
    }
  };

  const toggleCustomerSelection = (customerId: string) => {
    setSelectedCustomersForComparison(prev => {
      if (prev.includes(customerId)) {
        return prev.filter(id => id !== customerId);
      } else {
        if (prev.length >= 2) {
          alert('Sie können maximal 2 Kunden für den Vergleich auswählen.');
          return prev;
        }
        return [...prev, customerId];
      }
    });
  };

  const renderHomePage = () => (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="text-center mb-16">
        <h1 className="text-5xl font-bold text-gray-900 mb-6 tracking-tight">KI Sichtbarkeitsanalyse</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">Optimieren Sie Ihre Website für KI-Algorithmen und verbessern Sie Ihre digitale Sichtbarkeit</p>
      </div>

      {/* Quick Analysis Section */}
      <div className="bg-white rounded-3xl border border-gray-100 p-12 mb-12 shadow-sm">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-8">Schnellanalyse starten</h2>
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3 text-left">
                Website-URL
              </label>
              <input
                type="url"
                value={quickAnalysisUrl}
                onChange={(e) => setQuickAnalysisUrl(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleQuickAnalysis()}
                placeholder="https://example.com"
                className="w-full px-6 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium text-lg transition-all duration-200"
              />
            </div>
            <button
              onClick={handleQuickAnalysis}
              disabled={!quickAnalysisUrl.trim() || loading}
              className={`w-full px-8 py-4 rounded-2xl font-semibold text-lg transition-all duration-300 ${
                !quickAnalysisUrl.trim() || loading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-3">
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-black border-t-transparent"></div>
                  <span>Analysiere Website...</span>
                </div>
              ) : (
                'Analyse starten'
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Results Section */}
      {analysisResult && (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 mb-12 shadow-sm">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Analyse-Ergebnisse</h2>
              <button
                onClick={() => setAnalysisResult(null)}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100">
              <div className="prose prose-lg max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono leading-relaxed">
                  {analysisResult}
                </pre>
              </div>
            </div>
            <div className="mt-8 flex justify-center space-x-4">
              <button
                onClick={() => handleNavigateToCopilot(analysisResult, 'Schnellanalyse', quickAnalysisUrl)}
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Mit KI-Copilot besprechen
              </button>
              <button
                onClick={() => handleExportPPTX()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 2a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H7a1 1 0 01-1-1V6z" clipRule="evenodd" />
                </svg>
                <span>PowerPoint Export</span>
              </button>
              <button
                onClick={() => handleExportPDF()}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0 2 2 0 012 0z" clipRule="evenodd" />
                </svg>
                <span>PDF Export</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="text-4xl font-bold text-gray-900 mb-3">{customers.length}</div>
          <div className="text-gray-600 font-medium">Gesamt Kunden</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="text-4xl font-bold text-gray-900 mb-3">
            {customers.filter(c => c.status === 'active').length}
          </div>
          <div className="text-gray-600 font-medium">Aktive Kunden</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm hover:shadow-md transition-all duration-200">
          <div className="text-4xl font-bold text-gray-900 mb-3">
            {customers.filter(c => c.status === 'prospect').length}
          </div>
          <div className="text-gray-600 font-medium">Interessenten</div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Weitere Aktionen</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <button
            onClick={() => setCurrentPage('customers')}
            className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Kunden verwalten
          </button>
          <button
            onClick={() => setCurrentPage('history')}
            className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Analyse-Historie
          </button>
          <button
            onClick={() => setShowComparisonModal(true)}
            className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Website-Vergleich
          </button>
        </div>
      </div>
    </div>
  );

  const renderCustomersPage = () => (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 p-8 mb-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Suche
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nach Name, E-Mail oder Firma suchen..."
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200"
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Status
            </label>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
              >
                <option value="all">Alle Status</option>
                <option value="active">Aktiv</option>
                <option value="inactive">Inaktiv</option>
                <option value="prospect">Interessent</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer List */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
        <div className="px-8 py-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-900">
            Kunden ({filteredCustomers.length})
          </h2>
        </div>
        
        {filteredCustomers.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📋</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Keine Kunden gefunden</h3>
            <p className="text-gray-500">Erstellen Sie Ihren ersten Kunden, um zu beginnen.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    <div className="text-left">
                      <div className="text-xs text-gray-500 mb-1">Vergleich</div>
                      <input
                        type="checkbox"
                        checked={selectedCustomersForComparison.length === filteredCustomers.length && filteredCustomers.length > 0}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCustomersForComparison(filteredCustomers.slice(0, 2).map(c => c.id));
                          } else {
                            setSelectedCustomersForComparison([]);
                          }
                        }}
                        className="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      />
                    </div>
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Kunde
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Firma
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Website
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-8 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Aktionen
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-gray-50 transition-colors duration-200">
                    <td className="px-8 py-6 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedCustomersForComparison.includes(customer.id)}
                        onChange={() => toggleCustomerSelection(customer.id)}
                        className="rounded border-gray-300 text-gray-900 focus:ring-gray-900"
                      />
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">
                          {customer.name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {customer.email}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-900">
                      {customer.company}
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-sm text-gray-900">
                      <a 
                        href={customer.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-gray-900 hover:text-gray-600 font-medium transition-colors duration-200"
                      >
                        {customer.website}
                      </a>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap">
                      <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${getStatusColor(customer.status)} text-white`}>
                        {getStatusText(customer.status)}
                      </span>
                    </td>
                    <td className="px-8 py-6 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-3">
                        <button
                          onClick={() => handleAnalyzeCustomer(customer)}
                          className="text-gray-900 hover:text-gray-600 font-medium transition-colors duration-200"
                        >
                          Analysieren
                        </button>
                        <button
                          onClick={() => setEditingCustomer(customer)}
                          className="text-gray-900 hover:text-gray-600 font-medium transition-colors duration-200"
                        >
                          Bearbeiten
                        </button>
                        <button
                          onClick={() => handleDeleteCustomer(customer.id)}
                          className="text-red-600 hover:text-red-700 font-medium transition-colors duration-200"
                        >
                          Löschen
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Analysis Results Section for Customer Analysis */}
      {analysisResult && selectedCustomer && (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 mt-8 shadow-sm">
          <div className="max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Analyse-Ergebnisse für {selectedCustomer.name}</h2>
              <button
                onClick={() => {
                  setAnalysisResult(null);
                  setSelectedCustomer(null);
                }}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100">
              <div className="prose prose-lg max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono leading-relaxed">
                  {analysisResult}
                </pre>
              </div>
            </div>
            <div className="mt-8 flex justify-center space-x-4">
              <button
                onClick={() => handleNavigateToCopilot(analysisResult, selectedCustomer?.name, selectedCustomer?.website)}
                className="bg-gray-900 hover:bg-gray-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Mit KI-Copilot besprechen
              </button>
              <button
                onClick={() => handleExportPPTX()}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 2a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H7a1 1 0 01-1-1V6z" clipRule="evenodd" />
                </svg>
                <span>PowerPoint Export</span>
              </button>
              <button
                onClick={() => handleExportPDF()}
                className="bg-red-600 hover:bg-red-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0 2 2 0 012 0z" clipRule="evenodd" />
                </svg>
                <span>PDF Export</span>
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );

  const renderCopilotPage = () => (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">KI-Copilot</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">Ihr intelligenter Assistent für KI-Sichtbarkeitsoptimierung</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Chat Interface */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 p-8 h-[600px] flex flex-col shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Chat mit KI-Copilot</h2>
            
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto mb-6 space-y-4 pr-2">
              {copilotMessages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-6">🤖</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">Willkommen beim KI-Copilot!</h3>
                  <p className="text-gray-600 max-w-md mx-auto mb-6">
                    Ich helfe Ihnen dabei, die Verbesserungsvorschläge aus Ihren Analysen umzusetzen. 
                    Starten Sie eine Konversation und lassen Sie uns gemeinsam an Ihrer Website arbeiten!
                  </p>
                  <div className="bg-gray-50 rounded-xl p-4 max-w-md mx-auto">
                    <p className="text-sm text-gray-700 mb-3 font-medium">💡 Tipp:</p>
                    <p className="text-sm text-gray-600">
                      Nutzen Sie die Schnellaktionen rechts oder stellen Sie mir direkt eine Frage zur Analyse!
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {copilotMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-6 py-4 rounded-2xl ${
                          message.type === 'user'
                            ? 'bg-gray-900 text-white'
                            : 'bg-gray-50 text-gray-900 border border-gray-100'
                        }`}
                      >
                        {message.type === 'assistant' ? (
                          <div 
                            className="text-sm prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{
                              __html: message.content
                                .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold">$1</strong>')
                                .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
                                .replace(/## (.*?)$/gm, '<h2 class="text-base font-bold text-gray-900 mt-3 mb-2 border-b border-gray-200 pb-1">$1</h2>')
                                .replace(/### (.*?)$/gm, '<h3 class="text-sm font-semibold text-gray-800 mt-2 mb-1">$1</h3>')
                                .replace(/#### (.*?)$/gm, '<h4 class="text-xs font-medium text-gray-700 mt-1 mb-1">$1</h4>')
                                .replace(/^- (.*?)$/gm, '<li class="ml-3 text-sm">• $1</li>')
                                .replace(/^(\d+)\. (.*?)$/gm, '<li class="ml-3 text-sm">$1. $2</li>')
                                .replace(/---/g, '<hr class="my-2 border-gray-200">')
                                .replace(/\n\n/g, '<br><br>')
                                .replace(/\n/g, '<br>')
                            }}
                          />
                        ) : (
                          <p className="text-sm">{message.content}</p>
                        )}
                        <p className={`text-xs mt-2 ${message.type === 'user' ? 'text-gray-300' : 'text-gray-500'}`}>
                          {new Date(message.timestamp).toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                    </div>
                  ))}
                  {copilotLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-50 border border-gray-100 text-gray-900 max-w-xs lg:max-w-md px-6 py-4 rounded-2xl">
                        <div className="flex items-center space-x-3">
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-900 border-t-transparent"></div>
                          <span className="text-sm font-medium">KI-Copilot schreibt...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Chat Input */}
            <div className="flex space-x-3">
              <input
                type="text"
                value={copilotInput}
                onChange={(e) => setCopilotInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleCopilotMessage()}
                placeholder="Fragen Sie den KI-Copilot..."
                className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200"
              />
              <button
                onClick={handleCopilotMessage}
                disabled={!copilotInput.trim() || copilotLoading}
                className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                Senden
              </button>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Analysis Selection */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Analyse-Kontext</h3>
            <div className="relative">
              <select
                value={selectedAnalysisForCopilot}
                onChange={(e) => setSelectedAnalysisForCopilot(e.target.value)}
                className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
              >
                <option value="">Keine Analyse ausgewählt</option>
                {analysisHistory.map((item) => (
                  <option key={item.id} value={item.customerName}>
                    {item.customerName} - {new Date(item.date).toLocaleDateString('de-DE')}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
            {selectedAnalysisForCopilot && (
              <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm text-gray-700">
                  {analysisHistory.find(item => item.id === selectedAnalysisForCopilot)?.result.substring(0, 150)}...
                </p>
              </div>
            )}
          </div>

          {/* Widget Integration */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Widget Integration</h3>
            <p className="text-sm text-gray-600 mb-4">
              Integrieren Sie den KI-Copilot in die Website Ihres Kunden. Das Widget erscheint nur für den Website-Inhaber.
            </p>
            <button
              onClick={() => {
                const code = generateEmbedCode('customer-id');
                navigator.clipboard.writeText(code);
                alert('Embed-Code in die Zwischenablage kopiert!');
              }}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Embed-Code kopieren
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">🚀 Schnellaktionen</h3>
            <p className="text-sm text-gray-600 mb-4">Klicken Sie auf eine Aktion für sofortige Hilfe:</p>
            <div className="space-y-3">
              <button
                onClick={() => handleQuickAction('ki_verbesserungspunkte')}
                className="w-full text-left p-4 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300 hover:shadow-sm"
              >
                🎯 KI-Verbesserungspunkte
              </button>
              <button
                onClick={() => handleQuickAction('ki_algorithmen_optimierung')}
                className="w-full text-left p-4 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300 hover:shadow-sm"
              >
                ⚡ KI-Algorithmen Optimierung
              </button>
              <button
                onClick={() => handleQuickAction('ki_optimierte_inhalte')}
                className="w-full text-left p-4 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300 hover:shadow-sm"
              >
                📝 KI-optimierte Inhalte
              </button>
              <button
                onClick={() => handleQuickAction('voice_search_optimierung')}
                className="w-full text-left p-4 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300 hover:shadow-sm"
              >
                🎤 Voice Search Optimierung
              </button>
              <button
                onClick={() => handleQuickAction('technische_ki_optimierung')}
                className="w-full text-left p-4 text-sm text-gray-900 hover:bg-gray-50 rounded-xl transition-all duration-200 font-medium border border-gray-200 hover:border-gray-300 hover:shadow-sm"
              >
                🔧 Technische KI-Optimierung
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderHistoryPage = () => (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Suche
            </label>
            <input
              type="text"
              value={historySearchTerm}
              onChange={(e) => setHistorySearchTerm(e.target.value)}
              placeholder="Nach Kunde, Website oder Analyse-Text suchen..."
              className="w-full px-4 py-4 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 shadow-sm hover:shadow-md"
            />
          </div>
          <div className="relative">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Zeitraum
            </label>
            <div className="relative">
              <select
                value={historyDateFilter}
                onChange={(e) => setHistoryDateFilter(e.target.value)}
                className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
              >
                <option value="all">Alle Zeiträume</option>
                <option value="today">Heute</option>
                <option value="week">Letzte 7 Tage</option>
                <option value="month">Letzter Monat</option>
                <option value="year">Letztes Jahr</option>
                <option value="custom">Benutzerdefiniert</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
          {historyDateFilter === 'custom' && (
            <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Von Datum
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Bis Datum
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  min={startDate}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-medium text-gray-900">
            Analyse-Historie ({filteredHistory.length} von {analysisHistory.length})
          </h2>
        </div>
        
        {filteredHistory.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {analysisHistory.length === 0 
                ? "Noch keine Analysen durchgeführt." 
                : "Keine Analysen mit den aktuellen Filtern gefunden."
              }
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredHistory.map((item) => (
              <div key={item.id} className="p-6">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">{item.customerName}</h3>
                    <p className="text-sm text-gray-500">{item.website}</p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(item.date).toLocaleDateString('de-DE')} {new Date(item.date).toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'})}
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-sm text-gray-700 whitespace-pre-line">
                    {item.result.substring(0, 200)}...
                  </p>
                  <div className="mt-4 flex justify-end space-x-3">
                    <button
                      onClick={() => {
                        setSelectedHistoryItem(item);
                        setShowHistoryDetailModal(true);
                      }}
                      className="bg-gray-900 hover:bg-gray-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                    >
                      Mehr anzeigen
                    </button>
                    <button
                      onClick={() => handleExportPPTX(item)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 2a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H7a1 1 0 01-1-1V6z" clipRule="evenodd" />
                      </svg>
                      <span>PowerPoint</span>
                    </button>
                    <button
                      onClick={() => handleExportPDF(item)}
                      className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0 2 2 0 012 0z" clipRule="evenodd" />
                      </svg>
                      <span>PDF Export</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 sticky top-0 z-50 backdrop-blur-sm bg-white/80">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-12">
              <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">KI Sichtbarkeitsanalyse</h1>
              <div className="flex space-x-2">
                <button
                  onClick={() => setCurrentPage('home')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    currentPage === 'home'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => setCurrentPage('customers')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    currentPage === 'customers'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Kunden
                </button>
                <button
                  onClick={() => setCurrentPage('history')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    currentPage === 'history'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  Historie
                </button>
                <button
                  onClick={() => setCurrentPage('copilot')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    currentPage === 'copilot'
                      ? 'bg-gray-900 text-white shadow-lg'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  KI-Copilot
                </button>
              </div>
            </div>
            {currentPage === 'customers' && (
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowCustomerComparisonModal(true)}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  Kunden vergleichen
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-gray-900 hover:bg-gray-800 text-white px-6 py-2.5 rounded-xl font-medium transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  + Neuer Kunde
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Page Content */}
      {currentPage === 'home' && renderHomePage()}
      {currentPage === 'customers' && renderCustomersPage()}
      {currentPage === 'history' && renderHistoryPage()}
      {currentPage === 'copilot' && renderCopilotPage()}

      {/* History Detail Modal */}
      {showHistoryDetailModal && selectedHistoryItem && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-8 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-2xl bg-white">
            {/* Close button in top right corner */}
            <button
              onClick={() => {
                setShowHistoryDetailModal(false);
                setSelectedHistoryItem(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-2 rounded-full hover:bg-gray-100"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Analyse-Details</h3>
              <p className="text-gray-600">
                {selectedHistoryItem.customerName} - {selectedHistoryItem.website}
              </p>
              <p className="text-sm text-gray-500">
                {new Date(selectedHistoryItem.date).toLocaleDateString('de-DE')} {new Date(selectedHistoryItem.date).toLocaleTimeString('de-DE', {hour: '2-digit', minute:'2-digit'})}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-2xl p-8 border border-gray-100 mb-6">
              <div className="prose prose-lg max-w-none">
                <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono leading-relaxed">
                  {selectedHistoryItem.result}
                </pre>
              </div>
            </div>

            <div className="flex justify-end space-x-4">
              <button
                onClick={() => handleExportPPTX(selectedHistoryItem)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 2a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H7a1 1 0 01-1-1V6z" clipRule="evenodd" />
                </svg>
                <span>PowerPoint Export</span>
              </button>
              <button
                onClick={() => handleExportPDF(selectedHistoryItem)}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center space-x-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0 2 2 0 012 0z" clipRule="evenodd" />
                </svg>
                <span>PDF Export</span>
              </button>
              <button
                onClick={() => {
                  setShowHistoryDetailModal(false);
                  setSelectedHistoryItem(null);
                }}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
              >
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Analysis Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  KI-Analyse: {selectedCustomer.name}
                </h3>
                <button
                  onClick={() => {
                    setSelectedCustomer(null);
                    setAnalysisResult(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              
              {loading ? (
                <div className="text-center py-8">
                  <p>Analysiere Website...</p>
                </div>
              ) : analysisResult ? (
                <div>
                  <div className="bg-gray-50 p-4 rounded-lg mb-4">
                    <h4 className="font-medium mb-2">Analyse-Ergebnis:</h4>
                    <div className="whitespace-pre-line text-sm">
                      {analysisResult}
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <button
                      onClick={() => handleExportPDF()}
                      className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                    >
                      📄 PDF Export
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCustomer(null);
                        setAnalysisResult(null);
                      }}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                    >
                      Schließen
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Neuen Kunden hinzufügen</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">E-Mail</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Firma</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Website</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({...formData, website: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">Status</label>
                  <div className="relative">
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as any})}
                      className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
                    >
                      <option value="prospect">Interessent</option>
                      <option value="active">Aktiv</option>
                      <option value="inactive">Inaktiv</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Notizen</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({...formData, notes: e.target.value})}
                    rows={3}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleAddCustomer}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Hinzufügen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Customer Modal */}
      {editingCustomer && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Kunde bearbeiten</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <input
                    type="text"
                    value={editingCustomer.name}
                    onChange={(e) => setEditingCustomer({...editingCustomer, name: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">E-Mail</label>
                  <input
                    type="email"
                    value={editingCustomer.email}
                    onChange={(e) => setEditingCustomer({...editingCustomer, email: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Firma</label>
                  <input
                    type="text"
                    value={editingCustomer.company}
                    onChange={(e) => setEditingCustomer({...editingCustomer, company: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Website</label>
                  <input
                    type="url"
                    value={editingCustomer.website}
                    onChange={(e) => setEditingCustomer({...editingCustomer, website: e.target.value})}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">Status</label>
                  <div className="relative">
                    <select
                      value={editingCustomer.status}
                      onChange={(e) => setEditingCustomer({...editingCustomer, status: e.target.value as any})}
                      className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
                    >
                      <option value="prospect">Interessent</option>
                      <option value="active">Aktiv</option>
                      <option value="inactive">Inaktiv</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Notizen</label>
                  <textarea
                    value={editingCustomer.notes}
                    onChange={(e) => setEditingCustomer({...editingCustomer, notes: e.target.value})}
                    rows={3}
                    className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-black font-medium"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 mt-6">
                <button
                  onClick={() => setEditingCustomer(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
                >
                  Abbrechen
                </button>
                <button
                  onClick={handleEditCustomer}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                >
                  Speichern
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Website Comparison Modal */}
      {showComparisonModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-8 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-2xl bg-white">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Website-Vergleich</h3>
              <p className="text-gray-600">Vergleichen Sie die KI-Sichtbarkeit zweier Websites</p>
            </div>
            
            {/* Comparison Type Selection */}
            <div className="mb-6">
              <div className="flex space-x-4 mb-4">
                <button
                  onClick={() => setComparisonType('urls')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    comparisonType === 'urls'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Neue Websites eingeben
                </button>
                <button
                  onClick={() => setComparisonType('customers')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    comparisonType === 'customers'
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Bestehende Kunden auswählen
                </button>
              </div>
            </div>

            {/* URL Input Section */}
            {comparisonType === 'urls' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website 1</label>
                  <input
                    type="url"
                    value={comparisonUrls.website1}
                    onChange={(e) => setComparisonUrls({...comparisonUrls, website1: e.target.value})}
                    placeholder="https://website1.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Website 2</label>
                  <input
                    type="url"
                    value={comparisonUrls.website2}
                    onChange={(e) => setComparisonUrls({...comparisonUrls, website2: e.target.value})}
                    placeholder="https://website2.com"
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200"
                  />
                </div>
              </div>
            )}

            {/* Customer Selection Section */}
            {comparisonType === 'customers' && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Kunden auswählen (max. 2)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto">
                  {customers.map((customer) => (
                    <div
                      key={customer.id}
                      className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                        selectedCustomersForComparison.includes(customer.id)
                          ? 'border-gray-900 bg-gray-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleCustomerSelection(customer.id)}
                    >
                      <div className="flex items-center space-x-3">
                        <input
                          type="checkbox"
                          checked={selectedCustomersForComparison.includes(customer.id)}
                          onChange={() => {}}
                          className="w-4 h-4 text-gray-900 border-gray-300 rounded focus:ring-gray-900"
                        />
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{customer.name}</h5>
                          <p className="text-sm text-gray-600">{customer.company}</p>
                          <p className="text-xs text-gray-500">{customer.website}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {customers.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <p>Keine Kunden verfügbar. Fügen Sie zuerst Kunden hinzu oder verwenden Sie "Neue Websites eingeben".</p>
                  </div>
                )}
              </div>
            )}

            {comparisonResults && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Vergleichsergebnisse</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                    <h5 className="font-semibold text-gray-900 mb-3">
                      {comparisonType === 'customers' && selectedCustomersForComparison[0] ? 
                        customers.find(c => c.id === selectedCustomersForComparison[0])?.name + ' - ' + 
                        customers.find(c => c.id === selectedCustomersForComparison[0])?.website :
                        comparisonUrls.website1
                      }
                    </h5>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap">
                      {comparisonResults.website1.result || 'Keine Daten verfügbar'}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                    <h5 className="font-semibold text-gray-900 mb-3">
                      {comparisonType === 'customers' && selectedCustomersForComparison[1] ? 
                        customers.find(c => c.id === selectedCustomersForComparison[1])?.name + ' - ' + 
                        customers.find(c => c.id === selectedCustomersForComparison[1])?.website :
                        comparisonUrls.website2
                      }
                    </h5>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap">
                      {comparisonResults.website2.result || 'Keine Daten verfügbar'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowComparisonModal(false);
                  setComparisonResults(null);
                  setComparisonUrls({ website1: '', website2: '' });
                  setSelectedCustomersForComparison([]);
                  setComparisonType('urls');
                }}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
              >
                Schließen
              </button>
              <button
                onClick={handleWebsiteComparison}
                disabled={
                  (comparisonType === 'urls' && (!comparisonUrls.website1.trim() || !comparisonUrls.website2.trim())) ||
                  (comparisonType === 'customers' && selectedCustomersForComparison.length !== 2) ||
                  comparisonLoading
                }
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  (comparisonType === 'urls' && (!comparisonUrls.website1.trim() || !comparisonUrls.website2.trim())) ||
                  (comparisonType === 'customers' && selectedCustomersForComparison.length !== 2) ||
                  comparisonLoading
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                }`}
              >
                {comparisonLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span>Vergleiche...</span>
                  </div>
                ) : (
                  'Vergleich starten'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Comparison Modal */}
      {showCustomerComparisonModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-8 border w-11/12 md:w-3/4 lg:w-2/3 shadow-lg rounded-2xl bg-white">
            <div className="mb-6">
              <h3 className="text-2xl font-bold text-gray-900 mb-2">Kunden-Website-Vergleich</h3>
              <p className="text-gray-600">Vergleichen Sie die KI-Sichtbarkeit Ihrer Kunden-Websites</p>
            </div>
            
            <div className="mb-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Kunden auswählen</h4>
              
              {/* Kunden-Auswahl */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">Kunde 1</label>
                  <div className="relative">
                    <select
                      value={selectedCustomersForComparison[0] || ''}
                      onChange={(e) => {
                        const newSelection = [...selectedCustomersForComparison];
                        newSelection[0] = e.target.value;
                        setSelectedCustomersForComparison(newSelection);
                      }}
                      className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
                    >
                      <option value="">Kunde auswählen...</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} - {customer.company}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="relative">
                  <label className="block text-sm font-semibold text-gray-900 mb-3">Kunde 2</label>
                  <div className="relative">
                    <select
                      value={selectedCustomersForComparison[1] || ''}
                      onChange={(e) => {
                        const newSelection = [...selectedCustomersForComparison];
                        newSelection[1] = e.target.value;
                        setSelectedCustomersForComparison(newSelection);
                      }}
                      className="w-full px-4 py-4 pr-12 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-black font-medium transition-all duration-200 appearance-none bg-white shadow-sm hover:shadow-md"
                    >
                      <option value="">Kunde auswählen...</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name} - {customer.company}
                        </option>
                      ))}
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-4 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ausgewählte Kunden Anzeige */}
              {selectedCustomersForComparison.length > 0 && (
                <div className="mb-6">
                  <h5 className="text-md font-semibold text-gray-900 mb-3">Ausgewählte Kunden</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedCustomersForComparison.map((customerId, index) => {
                      const customer = customers.find(c => c.id === customerId);
                      return customer ? (
                        <div key={customerId} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                          <div className="flex items-center justify-between">
                            <div>
                              <h6 className="font-semibold text-gray-900">{customer.name}</h6>
                              <p className="text-sm text-gray-600">{customer.company}</p>
                              <p className="text-sm text-gray-500">{customer.website}</p>
                            </div>
                            <button
                              onClick={() => {
                                const newSelection = selectedCustomersForComparison.filter(id => id !== customerId);
                                setSelectedCustomersForComparison(newSelection);
                              }}
                              className="text-red-600 hover:text-red-700"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              )}
            </div>

            {customerComparisonResults && (
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Vergleichsergebnisse</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                    <h5 className="font-semibold text-gray-900 mb-2">{customerComparisonResults.customer1.customer.name}</h5>
                    <p className="text-sm text-gray-600 mb-3">{customerComparisonResults.customer1.customer.website}</p>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap">
                      {customerComparisonResults.customer1.result || 'Keine Daten verfügbar'}
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100">
                    <h5 className="font-semibold text-gray-900 mb-2">{customerComparisonResults.customer2.customer.name}</h5>
                    <p className="text-sm text-gray-600 mb-3">{customerComparisonResults.customer2.customer.website}</p>
                    <div className="text-sm text-gray-700 whitespace-pre-wrap">
                      {customerComparisonResults.customer2.result || 'Keine Daten verfügbar'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3">
              <button
                onClick={() => {
                  setShowCustomerComparisonModal(false);
                  setCustomerComparisonResults(null);
                  setSelectedCustomersForComparison([]);
                }}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
              >
                Schließen
              </button>
              <button
                onClick={handleCustomerComparison}
                disabled={selectedCustomersForComparison.length !== 2 || customerComparisonLoading}
                className={`px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  selectedCustomersForComparison.length !== 2 || customerComparisonLoading
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-900 hover:bg-gray-800 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                }`}
              >
                {customerComparisonLoading ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                    <span>Vergleiche...</span>
                  </div>
                ) : (
                  'Vergleich starten'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
