// Airtable helper functions

export interface Customer {
  id: string;
  name: string;
  website: string;
  firma: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Analysis {
  id: string;
  customer_id: string;
  url: string;
  analysis_data: string;
  status: string;
  created_at: string;
  completed_at: string;
}

export interface CopilotChat {
  id: string;
  customer_id: string;
  messages: string;
  created_at: string;
  updated_at: string;
}

// Customer operations
export async function getCustomers(): Promise<Customer[]> {
  const response = await fetch('/api/airtable?table=customers&action=list');
  if (!response.ok) throw new Error('Failed to fetch customers');
  return response.json();
}

export async function createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'customers',
      action: 'create',
      data: customer
    })
  });
  if (!response.ok) throw new Error('Failed to create customer');
  return response.json();
}

export async function updateCustomer(customer: Customer): Promise<Customer> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'customers',
      action: 'update',
      data: customer
    })
  });
  if (!response.ok) throw new Error('Failed to update customer');
  return response.json();
}

export async function deleteCustomer(id: string): Promise<void> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'customers',
      action: 'delete',
      data: { id }
    })
  });
  if (!response.ok) throw new Error('Failed to delete customer');
}

// Analysis operations
export async function getAnalyses(): Promise<Analysis[]> {
  const response = await fetch('/api/airtable?table=analyses&action=list');
  if (!response.ok) throw new Error('Failed to fetch analyses');
  return response.json();
}

export async function createAnalysis(analysis: Omit<Analysis, 'id' | 'created_at' | 'completed_at'>): Promise<Analysis> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'analyses',
      action: 'create',
      data: analysis
    })
  });
  if (!response.ok) throw new Error('Failed to create analysis');
  return response.json();
}

// Copilot chat operations
export async function getCopilotChats(): Promise<CopilotChat[]> {
  const response = await fetch('/api/airtable?table=copilot_chats&action=list');
  if (!response.ok) throw new Error('Failed to fetch copilot chats');
  return response.json();
}

export async function createCopilotChat(chat: Omit<CopilotChat, 'id' | 'created_at' | 'updated_at'>): Promise<CopilotChat> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'copilot_chats',
      action: 'create',
      data: chat
    })
  });
  if (!response.ok) throw new Error('Failed to create copilot chat');
  return response.json();
}

export async function updateCopilotChat(chat: CopilotChat): Promise<CopilotChat> {
  const response = await fetch('/api/airtable', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      table: 'copilot_chats',
      action: 'update',
      data: chat
    })
  });
  if (!response.ok) throw new Error('Failed to update copilot chat');
  return response.json();
} 