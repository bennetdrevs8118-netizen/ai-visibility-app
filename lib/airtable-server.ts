// Server-side Airtable helper functions
import Airtable from 'airtable';

const base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(process.env.AIRTABLE_BASE_ID!);

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  agencyId?: string;
  subscription?: string;
  stripeCustomerId?: string;
  createdAt?: string;
}

export async function getUsers(): Promise<User[]> {
  try {
    const records = await base('Users').select().all();
    return records.map(record => ({
      id: record.id,
      email: record.get('email') as string,
      firstName: record.get('firstName') as string,
      lastName: record.get('lastName') as string,
      role: record.get('role') as string,
      agencyId: record.get('agencyId') as string,
      subscription: record.get('subscription') as string || 'free',
      stripeCustomerId: record.get('stripeCustomerId') as string,
      createdAt: record.get('createdAt') as string
    }));
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
}

export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const records = await base('Users')
      .select({
        filterByFormula: `{email} = '${email}'`
      })
      .all();

    if (records.length === 0) {
      return null;
    }

    const record = records[0];
    return {
      id: record.id,
      email: record.get('email') as string,
      firstName: record.get('firstName') as string,
      lastName: record.get('lastName') as string,
      role: record.get('role') as string,
      agencyId: record.get('agencyId') as string,
      subscription: record.get('subscription') as string || 'free',
      stripeCustomerId: record.get('stripeCustomerId') as string,
      createdAt: record.get('createdAt') as string
    };
  } catch (error) {
    console.error('Error fetching user by email:', error);
    throw error;
  }
}

export async function createUser(userData: Partial<User>): Promise<User> {
  try {
    const record = await base('Users').create([
      {
        fields: {
          email: userData.email!,
          firstName: userData.firstName!,
          lastName: userData.lastName!,
          role: userData.role!,
          agencyId: userData.agencyId,
          subscription: userData.subscription || 'free',
          stripeCustomerId: userData.stripeCustomerId
        }
      }
    ]);

    const createdRecord = record[0];
    return {
      id: createdRecord.id,
      email: createdRecord.get('email') as string,
      firstName: createdRecord.get('firstName') as string,
      lastName: createdRecord.get('lastName') as string,
      role: createdRecord.get('role') as string,
      agencyId: createdRecord.get('agencyId') as string,
      subscription: createdRecord.get('subscription') as string || 'free',
      stripeCustomerId: createdRecord.get('stripeCustomerId') as string,
      createdAt: createdRecord.get('createdAt') as string
    };
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}

export async function updateUser(userId: string, updates: Partial<User>): Promise<User> {
  try {
    const record = await base('Users').update([
      {
        id: userId,
        fields: {
          ...(updates.email && { email: updates.email }),
          ...(updates.firstName && { firstName: updates.firstName }),
          ...(updates.lastName && { lastName: updates.lastName }),
          ...(updates.role && { role: updates.role }),
          ...(updates.agencyId && { agencyId: updates.agencyId }),
          ...(updates.subscription && { subscription: updates.subscription }),
          ...(updates.stripeCustomerId && { stripeCustomerId: updates.stripeCustomerId })
        }
      }
    ]);

    const updatedRecord = record[0];
    return {
      id: updatedRecord.id,
      email: updatedRecord.get('email') as string,
      firstName: updatedRecord.get('firstName') as string,
      lastName: updatedRecord.get('lastName') as string,
      role: updatedRecord.get('role') as string,
      agencyId: updatedRecord.get('agencyId') as string,
      subscription: updatedRecord.get('subscription') as string || 'free',
      stripeCustomerId: updatedRecord.get('stripeCustomerId') as string,
      createdAt: updatedRecord.get('createdAt') as string
    };
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
}

export async function deleteUser(userId: string): Promise<void> {
  try {
    await base('Users').destroy([userId]);
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
} 