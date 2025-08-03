import { NextRequest, NextResponse } from 'next/server';
import Airtable from 'airtable';

// Airtable configuration
const AIRTABLE_API_KEY = 'pati9aWO3g5a3lYAC.ff0bef48a7702a10a4a40180483b9d1aa5221a6650d8bda905b94eadef916a05';
const AIRTABLE_BASE_ID = 'appU4pJYXNukZHzF1';

const base = new Airtable({ apiKey: AIRTABLE_API_KEY }).base(AIRTABLE_BASE_ID);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const table = searchParams.get('table');
    const action = searchParams.get('action');

    if (!table || !action) {
      return NextResponse.json({ error: 'Missing table or action parameter' }, { status: 400 });
    }

    switch (table) {
      case 'customers':
        if (action === 'list') {
          const records = await base('Kunden').select().all();
          const customers = records.map(record => ({
            id: record.id,
            name: record.get('name') || '',
            website: record.get('website') || '',
            firma: record.get('firma') || '',
            status: record.get('status') || 'Aktiv',
            created_at: record.get('created_at') || new Date().toISOString(),
            updated_at: record.get('updated_at') || new Date().toISOString()
          }));
          return NextResponse.json(customers);
        }
        break;

      case 'analyses':
        if (action === 'list') {
          const records = await base('Analysen').select().all();
          const analyses = records.map(record => ({
            id: record.id,
            customer_id: record.get('customer_id') || '',
            url: record.get('url') || '',
            analysis_data: record.get('analysis_data') || '',
            status: record.get('status') || 'Completed',
            created_at: record.get('created_at') || new Date().toISOString(),
            completed_at: record.get('completed_at') || new Date().toISOString()
          }));
          return NextResponse.json(analyses);
        }
        break;

      case 'copilot_chats':
        if (action === 'list') {
          const records = await base('Copilot_Chats').select().all();
          const chats = records.map(record => ({
            id: record.id,
            customer_id: record.get('customer_id') || '',
            messages: record.get('messages') || '[]',
            created_at: record.get('created_at') || new Date().toISOString(),
            updated_at: record.get('updated_at') || new Date().toISOString()
          }));
          return NextResponse.json(chats);
        }
        break;

      default:
        return NextResponse.json({ error: 'Invalid table' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Airtable GET error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { table, action, data } = body;

    if (!table || !action || !data) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    switch (table) {
      case 'customers':
        if (action === 'create') {
          const record = await base('Kunden').create([
            {
              fields: {
                name: data.name,
                website: data.website,
                firma: data.firma,
                status: data.status || 'Aktiv',
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }
            }
          ]);
          return NextResponse.json({ id: record[0].id, ...data });
        } else if (action === 'update') {
          const record = await base('Kunden').update([
            {
              id: data.id,
              fields: {
                name: data.name,
                website: data.website,
                firma: data.firma,
                status: data.status,
                updated_at: new Date().toISOString()
              }
            }
          ]);
          return NextResponse.json({ id: record[0].id, ...data });
        } else if (action === 'delete') {
          await base('Kunden').destroy([data.id]);
          return NextResponse.json({ success: true });
        }
        break;

      case 'analyses':
        if (action === 'create') {
          const record = await base('Analysen').create([
            {
              fields: {
                customer_id: data.customer_id,
                url: data.url,
                analysis_data: JSON.stringify(data.analysis_data),
                status: data.status || 'Completed',
                created_at: new Date().toISOString(),
                completed_at: new Date().toISOString()
              }
            }
          ]);
          return NextResponse.json({ id: record[0].id, ...data });
        }
        break;

      case 'copilot_chats':
        if (action === 'create') {
          const record = await base('Copilot_Chats').create([
            {
              fields: {
                customer_id: data.customer_id,
                messages: JSON.stringify(data.messages),
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
              }
            }
          ]);
          return NextResponse.json({ id: record[0].id, ...data });
        } else if (action === 'update') {
          const record = await base('Copilot_Chats').update([
            {
              id: data.id,
              fields: {
                messages: JSON.stringify(data.messages),
                updated_at: new Date().toISOString()
              }
            }
          ]);
          return NextResponse.json({ id: record[0].id, ...data });
        }
        break;

      default:
        return NextResponse.json({ error: 'Invalid table' }, { status: 400 });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Airtable POST error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 