import Airtable from 'airtable';

// Airtable configuration
const AIRTABLE_API_KEY = process.env.AIRTABLE_API_KEY || 'patamDdPU8VoP1nXM.5eec53ad6d569382e0894e7fe1ea0c22850e0d24c3c07894a7f2f146b1f36b5f';
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID || 'appU4pJYXNukZHzF1';

const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(AIRTABLE_BASE_ID);

// Interfaces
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

export interface User {
  id: string;
  email: string;
  name: string;
  company: string;
  role: string;
  subscription: string;
  createdAt: string;
}

// Customer functions
export async function getCustomers(): Promise<Customer[]> {
  try {
    const records = await base('Kunden').select().all();
    return records.map(record => ({
      id: record.id,
      name: String(record.get('name') || ''),
      website: String(record.get('website') || ''),
      firma: String(record.get('firma') || ''),
      status: String(record.get('status') || 'Aktiv'),
      created_at: String(record.get('created_at') || new Date().toISOString()),
      updated_at: String(record.get('updated_at') || new Date().toISOString())
    }));
  } catch (error) {
    console.error('Error fetching customers:', error);
    return [];
  }
}

export async function createCustomer(customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>): Promise<Customer> {
  try {
    const record = await base('Kunden').create([
      {
        fields: {
          name: customer.name,
          website: customer.website,
          firma: customer.firma,
          status: customer.status,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }
    ]);
    
    return {
      id: record[0].id,
      name: String(record[0].get('name') || ''),
      website: String(record[0].get('website') || ''),
      firma: String(record[0].get('firma') || ''),
      status: String(record[0].get('status') || 'Aktiv'),
      created_at: String(record[0].get('created_at') || new Date().toISOString()),
      updated_at: String(record[0].get('updated_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error creating customer:', error);
    throw error;
  }
}

export async function deleteCustomer(id: string): Promise<void> {
  try {
    await base('Kunden').destroy([id]);
  } catch (error) {
    console.error('Error deleting customer:', error);
    throw error;
  }
}

// Analysis functions
export async function getAnalyses(): Promise<Analysis[]> {
  try {
    const records = await base('Analysen').select().all();
    return records.map(record => ({
      id: record.id,
      customer_id: String(record.get('customer_id') || ''),
      url: String(record.get('url') || ''),
      analysis_data: String(record.get('analysis_data') || ''),
      status: String(record.get('status') || 'Completed'),
      created_at: String(record.get('created_at') || new Date().toISOString()),
      completed_at: String(record.get('completed_at') || new Date().toISOString())
    }));
  } catch (error) {
    console.error('Error fetching analyses:', error);
    return [];
  }
}

export async function createAnalysis(analysis: Omit<Analysis, 'id' | 'created_at' | 'completed_at'>): Promise<Analysis> {
  try {
    const record = await base('Analysen').create([
      {
        fields: {
          customer_id: analysis.customer_id,
          url: analysis.url,
          analysis_data: analysis.analysis_data,
          status: analysis.status,
          created_at: new Date().toISOString(),
          completed_at: new Date().toISOString()
        }
      }
    ]);
    
    return {
      id: record[0].id,
      customer_id: String(record[0].get('customer_id') || ''),
      url: String(record[0].get('url') || ''),
      analysis_data: String(record[0].get('analysis_data') || ''),
      status: String(record[0].get('status') || 'Completed'),
      created_at: String(record[0].get('created_at') || new Date().toISOString()),
      completed_at: String(record[0].get('completed_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error creating analysis:', error);
    throw error;
  }
}

// User functions
export async function getUsers(): Promise<User[]> {
  try {
    const records = await base('Users').select().all();
    return records.map(record => ({
      id: record.id,
      email: String(record.get('email') || ''),
      name: String(record.get('name') || ''),
      company: String(record.get('company') || ''),
      role: String(record.get('role') || 'customer'),
      subscription: String(record.get('subscription') || 'free'),
      createdAt: String(record.get('created_at') || new Date().toISOString())
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const records = await base('Users').select({
      filterByFormula: `{email} = '${email}'`
    }).all();
    
    if (records.length === 0) {
      return null;
    }
    
    const record = records[0];
    return {
      id: record.id,
      email: String(record.get('email') || ''),
      name: String(record.get('name') || ''),
      company: String(record.get('company') || ''),
      role: String(record.get('role') || 'customer'),
      subscription: String(record.get('subscription') || 'free'),
      createdAt: String(record.get('created_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error fetching user by email:', error);
    return null;
  }
}

export async function createUser(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
  try {
    const record = await base('Users').create([
      {
        fields: {
          email: user.email,
          name: user.name,
          company: user.company,
          role: user.role,
          subscription: user.subscription,
          created_at: new Date().toISOString()
        }
      }
    ]);
    
    return {
      id: record[0].id,
      email: String(record[0].get('email') || ''),
      name: String(record[0].get('name') || ''),
      company: String(record[0].get('company') || ''),
      role: String(record[0].get('role') || 'customer'),
      subscription: String(record[0].get('subscription') || 'free'),
      createdAt: String(record[0].get('created_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function updateUser(id: string, updates: Partial<User>): Promise<User> {
  try {
    const record = await base('Users').update([
      {
        id,
        fields: {
          ...(updates.email && { email: updates.email }),
          ...(updates.name && { name: updates.name }),
          ...(updates.company && { company: updates.company }),
          ...(updates.role && { role: updates.role }),
          ...(updates.subscription && { subscription: updates.subscription })
        }
      }
    ]);
    
    return {
      id: record[0].id,
      email: String(record[0].get('email') || ''),
      name: String(record[0].get('name') || ''),
      company: String(record[0].get('company') || ''),
      role: String(record[0].get('role') || 'customer'),
      subscription: String(record[0].get('subscription') || 'free'),
      createdAt: String(record[0].get('created_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

// Copilot chat functions
export async function getCopilotChats(): Promise<CopilotChat[]> {
  try {
    const records = await base('Copilot_Chats').select().all();
    return records.map(record => ({
      id: record.id,
      customer_id: String(record.get('customer_id') || ''),
      messages: String(record.get('messages') || '[]'),
      created_at: String(record.get('created_at') || new Date().toISOString()),
      updated_at: String(record.get('updated_at') || new Date().toISOString())
    }));
  } catch (error) {
    console.error('Error fetching copilot chats:', error);
    return [];
  }
}

export async function createCopilotChat(chat: Omit<CopilotChat, 'id' | 'created_at' | 'updated_at'>): Promise<CopilotChat> {
  try {
    const record = await base('Copilot_Chats').create([
      {
        fields: {
          customer_id: chat.customer_id,
          messages: chat.messages,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      }
    ]);
    
    return {
      id: record[0].id,
      customer_id: String(record[0].get('customer_id') || ''),
      messages: String(record[0].get('messages') || '[]'),
      created_at: String(record[0].get('created_at') || new Date().toISOString()),
      updated_at: String(record[0].get('updated_at') || new Date().toISOString())
    };
  } catch (error) {
    console.error('Error creating copilot chat:', error);
    throw error;
  }
} 