'use client';

import { useState, useEffect } from 'react';
import { getCustomers, createCustomer, deleteCustomer } from '@/lib/airtable';

interface Customer {
  id: string;
  name: string;
  website: string;
  firma: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCustomer, setNewCustomer] = useState({
    name: '',
    website: '',
    firma: '',
    status: 'Aktiv'
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const data = await getCustomers();
      setCustomers(data);
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.name || !newCustomer.website || !newCustomer.firma) {
      alert('Bitte füllen Sie alle Felder aus.');
      return;
    }

    try {
      await createCustomer(newCustomer);
      setNewCustomer({ name: '', website: '', firma: '', status: 'Aktiv' });
      setShowAddForm(false);
      loadCustomers(); // Reload the list
      alert('Kunde erfolgreich hinzugefügt!');
    } catch (error) {
      console.error('Error adding customer:', error);
      alert('Fehler beim Hinzufügen des Kunden.');
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (confirm('Sind Sie sicher, dass Sie diesen Kunden löschen möchten?')) {
      try {
        await deleteCustomer(id);
        loadCustomers(); // Reload the list
        alert('Kunde erfolgreich gelöscht!');
      } catch (error) {
        console.error('Error deleting customer:', error);
        alert('Fehler beim Löschen des Kunden.');
      }
    }
  };

  const handleRunAnalysis = async (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer) { alert('Kunde nicht gefunden.'); return; }
    
    try {
      const res = await fetch('/api/analyse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          url: customer.website, 
          customerName: customer.name, 
          customerCompany: customer.firma 
        }),
      });
      const data = await res.json();
      if (data?.resultText) {
        alert(`Analyse für ${customer.name} erfolgreich gestartet!\n\nErgebnisse werden in der Historie gespeichert.`);
        console.log('Analysis results:', data.resultText);
      } else {
        alert('Fehler bei der Analyse. Bitte versuchen Sie es erneut.');
      }
    } catch (error) {
      console.error('Fehler bei der Analyse:', error);
      alert('Fehler bei der Analyse. Bitte versuchen Sie es erneut.');
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Lade Kunden...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Kunden-Management</h1>
        <p className="text-gray-600">Verwalten Sie Ihre Kunden und starten Sie Analysen</p>
      </div>

      {/* Add Customer Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          {showAddForm ? 'Abbrechen' : '+ Neuen Kunden hinzufügen'}
        </button>
      </div>

      {/* Add Customer Form */}
      {showAddForm && (
        <div className="card p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Neuen Kunden hinzufügen</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
              <input
                type="text"
                value={newCustomer.name}
                onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                className="input-modern"
                placeholder="Kundenname"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Website</label>
              <input
                type="url"
                value={newCustomer.website}
                onChange={(e) => setNewCustomer({...newCustomer, website: e.target.value})}
                className="input-modern"
                placeholder="https://example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Firma</label>
              <input
                type="text"
                value={newCustomer.firma}
                onChange={(e) => setNewCustomer({...newCustomer, firma: e.target.value})}
                className="input-modern"
                placeholder="Firmenname"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
              <select
                value={newCustomer.status}
                onChange={(e) => setNewCustomer({...newCustomer, status: e.target.value})}
                className="input-modern"
              >
                <option value="Aktiv">Aktiv</option>
                <option value="Inaktiv">Inaktiv</option>
                <option value="Prospekt">Prospekt</option>
              </select>
            </div>
          </div>
          <div className="mt-4">
            <button
              onClick={handleAddCustomer}
              className="bg-green-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-green-700 transition-colors"
            >
              Kunde hinzufügen
            </button>
          </div>
        </div>
      )}

      {/* Customers Table */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Kunden-Liste</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Kunde
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Website
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Firma
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Erstellt
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Aktionen
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <a 
                      href={customer.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-sm text-blue-600 hover:text-blue-800"
                    >
                      {customer.website}
                    </a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {customer.firma}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      customer.status === 'Aktiv' 
                        ? 'bg-green-100 text-green-800' 
                        : customer.status === 'Inaktiv'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(customer.created_at).toLocaleDateString('de-DE')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleRunAnalysis(customer.id)}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        Analyse starten
                      </button>
                      <button
                        onClick={() => handleDeleteCustomer(customer.id)}
                        className="text-red-600 hover:text-red-900"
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
      </div>

      {customers.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">Noch keine Kunden vorhanden.</p>
          <button
            onClick={() => setShowAddForm(true)}
            className="mt-4 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Ersten Kunden hinzufügen
          </button>
        </div>
      )}
    </div>
  );
} 