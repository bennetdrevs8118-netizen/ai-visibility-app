import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Database utility functions
export async function connectDB() {
  try {
    await prisma.$connect();
    console.log('✅ Database connected successfully');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

export async function disconnectDB() {
  try {
    await prisma.$disconnect();
    console.log('✅ Database disconnected successfully');
  } catch (error) {
    console.error('❌ Database disconnection failed:', error);
  }
}

// User management functions
export async function createUser(data: {
  email: string;
  name?: string;
  company?: string;
}) {
  return await prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      company: data.company,
    },
  });
}

export async function getUserByEmail(email: string) {
  return await prisma.user.findUnique({
    where: { email },
    include: {
      customers: true,
      analyses: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      monitoringItems: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

export async function updateUserSubscription(
  userId: string,
  data: {
    stripeCustomerId?: string;
    subscriptionId?: string;
    subscriptionStatus?: string;
    subscriptionPlan?: string;
    subscriptionEndDate?: Date;
  }
) {
  return await prisma.user.update({
    where: { id: userId },
    data,
  });
}

// Customer management functions
export async function createCustomer(data: {
  userId: string;
  name: string;
  company: string;
  website: string;
  email?: string;
  phone?: string;
  notes?: string;
}) {
  return await prisma.customer.create({
    data,
  });
}

export async function getCustomersByUserId(userId: string) {
  return await prisma.customer.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

// Analysis management functions
export async function createAnalysis(data: {
  userId: string;
  url: string;
  customerName: string;
  customerCompany: string;
  customerId?: string;
}) {
  return await prisma.analysis.create({
    data,
  });
}

export async function updateAnalysis(
  id: string,
  data: {
    status?: string;
    score?: number;
    recommendations?: number;
    resultText?: string;
  }
) {
  return await prisma.analysis.update({
    where: { id },
    data,
  });
}

export async function getAnalysesByUserId(userId: string, limit = 50) {
  return await prisma.analysis.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

// Monitoring management functions
export async function createMonitoringItem(data: {
  userId: string;
  website: string;
  customerName: string;
  customerCompany: string;
  customerId?: string;
  interval?: string;
  nextCheck: Date;
}) {
  return await prisma.monitoringItem.create({
    data,
  });
}

export async function updateMonitoringItem(
  id: string,
  data: {
    status?: string;
    score?: number;
    lastCheck?: Date;
    nextCheck?: Date;
    interval?: string;
  }
) {
  return await prisma.monitoringItem.update({
    where: { id },
    data,
  });
}

export async function getMonitoringItemsByUserId(userId: string) {
  return await prisma.monitoringItem.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

// Performance metrics functions
export async function createPerformanceMetric(data: {
  userId: string;
  name: string;
  value: number;
  unit: string;
  target: number;
  trend?: string;
  change?: number;
  status?: string;
  timeframe?: string;
}) {
  return await prisma.performanceMetric.create({
    data,
  });
}

export async function getPerformanceMetricsByUserId(userId: string, timeframe = '7d') {
  return await prisma.performanceMetric.findMany({
    where: { 
      userId,
      timeframe,
    },
    orderBy: { createdAt: 'desc' },
  });
}

// Webhook event functions
export async function createWebhookEvent(data: {
  stripeId: string;
  type: string;
  data: string;
}) {
  return await prisma.webhookEvent.create({
    data,
  });
}

export async function updateWebhookEvent(
  id: string,
  data: {
    status?: string;
    processedAt?: Date;
  }
) {
  return await prisma.webhookEvent.update({
    where: { id },
    data,
  });
}

// API usage tracking
export async function logApiUsage(data: {
  endpoint: string;
  method: string;
  statusCode: number;
  responseTime: number;
  userId?: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  return await prisma.apiUsage.create({
    data,
  });
}

// Usage statistics
export async function getUserUsageStats(userId: string) {
  const [analysesCount, customersCount, monitoringCount] = await Promise.all([
    prisma.analysis.count({ where: { userId } }),
    prisma.customer.count({ where: { userId } }),
    prisma.monitoringItem.count({ where: { userId } }),
  ]);

  return {
    analysesCount,
    customersCount,
    monitoringCount,
  };
} 