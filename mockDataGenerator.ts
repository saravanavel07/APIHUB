/**
 * API HUB — Mock Data Generator Engine
 * Realistic, schema-driven mock response generator for offline testing and API simulation.
 */

export interface MockSchemaField {
  name: string;
  type: 'uuid' | 'name' | 'email' | 'number' | 'boolean' | 'date' | 'price' | 'status' | 'sentence' | 'url';
}

export interface MockTemplate {
  id: string;
  name: string;
  category: 'Auth & Users' | 'E-Commerce' | 'Content & Social' | 'Finance' | 'DevOps & IoT' | 'Error Envelopes';
  description: string;
  defaultStatus: number;
  generate: (count?: number) => any;
}

// Random helper utilities
function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomNumber(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFloat(min: number, max: number, decimals = 2): number {
  const str = (Math.random() * (max - min) + min).toFixed(decimals);
  return parseFloat(str);
}

function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function generatePrefixedId(prefix: string): string {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyz';
  let str = '';
  for (let i = 0; i < 9; i++) {
    str += chars[Math.floor(Math.random() * chars.length)];
  }
  return `${prefix}_${str}`;
}

const FIRST_NAMES = ['Elena', 'Marcus', 'Aria', 'Siddharth', 'Zoe', 'Julian', 'Keiko', 'Lucas', 'Priya', 'Amara', 'David', 'Leila'];
const LAST_NAMES = ['Vance', 'Chen', 'Sterling', 'Patel', 'Novak', 'Tanaka', 'O\'Connor', 'Moreau', 'Kowalski', 'Dubois', 'Kim'];
const ROLES = ['Developer', 'Lead Engineer', 'Product Designer', 'DevOps Specialist', 'Security Analyst', 'Administrator'];
const DEPARTMENTS = ['Core Platform', 'Infrastructure', 'Mobile API', 'Data Engineering', 'Edge Network'];
const PRODUCT_TITLES = [
  'HyperDrive Quantum SSD 2TB',
  'Nexus Wireless Mechanical Keyboard',
  'AeroBlade Precision Gaming Mouse',
  'UltraView 34" Curved OLED Monitor',
  'Synapse Low-Latency Noise Cancelling Headset',
  'Titan Thermal Core GPU Cooler',
  'Vanguard Modular Ergonomic Desk',
  'OpticShield 4K HDR Web Camera',
];
const PRODUCT_CATEGORIES = ['Hardware', 'Peripherals', 'Displays', 'Audio', 'Workstation', 'Networking'];
const STATUS_OPTIONS = ['active', 'pending', 'verified', 'archived'];
const ORDER_STATUSES = ['processing', 'payment_confirmed', 'shipped', 'out_for_delivery', 'delivered'];

export function generateFieldValue(type: MockSchemaField['type']): any {
  switch (type) {
    case 'uuid':
      return generateUuid();
    case 'name':
      return `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`;
    case 'email': {
      const first = randomItem(FIRST_NAMES).toLowerCase();
      const last = randomItem(LAST_NAMES).toLowerCase().replace(/[^a-z]/g, '');
      return `${first}.${last}@enterprise-hub.dev`;
    }
    case 'number':
      return randomNumber(10, 9999);
    case 'boolean':
      return Math.random() > 0.3;
    case 'date': {
      const pastDays = randomNumber(0, 45);
      const d = new Date(Date.now() - pastDays * 86400000 - randomNumber(1000, 3600000));
      return d.toISOString();
    }
    case 'price':
      return randomFloat(19.99, 899.99);
    case 'status':
      return randomItem(STATUS_OPTIONS);
    case 'sentence':
      return randomItem([
        'Optimized gateway latency via decentralized edge caching.',
        'High-throughput microservices deployed across distributed clusters.',
        'Automated telemetry telemetry stream analyzed with zero packet drops.',
        'Real-time token exchange verified with cryptographic signature.',
        'Asynchronous job worker processed payload within guaranteed SLA.',
      ]);
    case 'url':
      return `https://cdn.enterprise-api.io/assets/${generatePrefixedId('asset')}.png`;
    default:
      return 'Mock value';
  }
}

// Preset template definitions
export const MOCK_TEMPLATES: MockTemplate[] = [
  {
    id: 'user_profile',
    name: 'User Profile',
    category: 'Auth & Users',
    description: 'Detailed developer account with roles, security flags, and preferences',
    defaultStatus: 200,
    generate: () => {
      const first = randomItem(FIRST_NAMES);
      const last = randomItem(LAST_NAMES);
      return {
        id: generatePrefixedId('usr'),
        uuid: generateUuid(),
        username: `${first.toLowerCase()}_${last.toLowerCase().replace(/[^a-z]/g, '')}`,
        fullName: `${first} ${last}`,
        email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@apihub.internal`,
        avatarUrl: `https://images.unsplash.com/photo-${randomNumber(1500000, 1600000)}?w=150&auto=format&fit=crop`,
        role: randomItem(ROLES),
        department: randomItem(DEPARTMENTS),
        isEmailVerified: true,
        twoFactorEnabled: Math.random() > 0.4,
        quota: {
          rateLimitPerMin: 1200,
          usedToday: randomNumber(140, 980),
          tier: 'enterprise-developer',
        },
        preferences: {
          theme: 'dark-cyber',
          telemetrySharing: true,
          defaultOutputFormat: 'json',
          notificationChannels: ['slack', 'email'],
        },
        createdAt: new Date(Date.now() - randomNumber(30, 200) * 86400000).toISOString(),
        lastActiveAt: new Date().toISOString(),
      };
    },
  },
  {
    id: 'users_list',
    name: 'Users List (Paginated)',
    category: 'Auth & Users',
    description: 'Collection of accounts with total count, pagination metadata, and records',
    defaultStatus: 200,
    generate: (count = 5) => {
      const items = Array.from({ length: Math.min(Math.max(count, 1), 25) }, () => {
        const first = randomItem(FIRST_NAMES);
        const last = randomItem(LAST_NAMES);
        return {
          id: generatePrefixedId('usr'),
          name: `${first} ${last}`,
          email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@apihub.internal`,
          role: randomItem(ROLES),
          status: randomItem(STATUS_OPTIONS),
          joinedAt: new Date(Date.now() - randomNumber(5, 120) * 86400000).toISOString(),
        };
      });
      return {
        data: items,
        pagination: {
          page: 1,
          perPage: items.length,
          totalItems: 84,
          totalPages: Math.ceil(84 / items.length),
          hasNextPage: true,
          hasPrevPage: false,
        },
        meta: {
          serverCluster: 'us-east-zone-1',
          executionLatency: `${randomNumber(12, 45)}ms`,
        },
      };
    },
  },
  {
    id: 'auth_jwt',
    name: 'Auth Token / Login Session',
    category: 'Auth & Users',
    description: 'JWT bearer token response with refresh credentials and permitted scopes',
    defaultStatus: 200,
    generate: () => {
      const userId = generatePrefixedId('usr');
      return {
        tokenType: 'Bearer',
        accessToken: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.${btoa(
          JSON.stringify({ sub: userId, iat: Math.floor(Date.now() / 1000) })
        ).replace(/=/g, '')}.signature_${generatePrefixedId('sig')}`,
        refreshToken: `rt_${generateUuid().replace(/-/g, '')}`,
        expiresIn: 3600,
        scope: 'read:api write:endpoints admin:monitoring metrics:export',
        user: {
          id: userId,
          email: 'dev.lead@apihub.internal',
          tier: 'premium_developer',
        },
        issuedAt: new Date().toISOString(),
      };
    },
  },
  {
    id: 'product_catalog',
    name: 'Products Catalog (E-Commerce)',
    category: 'E-Commerce',
    description: 'Hardware and peripheral items with pricing, SKUs, inventory, and reviews',
    defaultStatus: 200,
    generate: (count = 4) => {
      const items = Array.from({ length: Math.min(Math.max(count, 1), 20) }, () => {
        const title = randomItem(PRODUCT_TITLES);
        const category = randomItem(PRODUCT_CATEGORIES);
        const price = randomFloat(49.99, 499.99);
        return {
          id: generatePrefixedId('prod'),
          sku: `SKU-${randomNumber(1000, 9999)}-${category.substring(0, 3).toUpperCase()}`,
          title,
          category,
          price,
          currency: 'USD',
          inStock: Math.random() > 0.15,
          inventoryCount: randomNumber(3, 142),
          rating: {
            average: randomFloat(4.1, 4.9, 1),
            reviewCount: randomNumber(18, 480),
          },
          tags: ['flagship', 'developer-certified', 'in-demand'],
          lastRestocked: new Date(Date.now() - randomNumber(2, 20) * 86400000).toISOString(),
        };
      });
      return {
        count: items.length,
        items,
        timestamp: new Date().toISOString(),
      };
    },
  },
  {
    id: 'order_receipt',
    name: 'Order Receipt & Tracking',
    category: 'E-Commerce',
    description: 'Complete purchase checkout with line items, tax calculations, and shipping status',
    defaultStatus: 200,
    generate: () => {
      const lineItems = [
        {
          productId: generatePrefixedId('prod'),
          name: randomItem(PRODUCT_TITLES),
          quantity: randomNumber(1, 3),
          unitPrice: 129.99,
          totalPrice: 129.99,
        },
        {
          productId: generatePrefixedId('prod'),
          name: randomItem(PRODUCT_TITLES),
          quantity: 1,
          unitPrice: 79.5,
          totalPrice: 79.5,
        },
      ];
      const subtotal = lineItems.reduce((acc, curr) => acc + curr.totalPrice, 0);
      const tax = parseFloat((subtotal * 0.0825).toFixed(2));
      const shipping = 12.0;
      const total = parseFloat((subtotal + tax + shipping).toFixed(2));

      return {
        orderId: generatePrefixedId('ord'),
        orderNumber: `ORD-${randomNumber(100000, 999999)}`,
        status: randomItem(ORDER_STATUSES),
        placedAt: new Date(Date.now() - randomNumber(1, 14) * 3600000).toISOString(),
        currency: 'USD',
        summary: {
          subtotal,
          tax,
          shippingFee: shipping,
          discount: 0.0,
          totalAmount: total,
        },
        payment: {
          method: 'credit_card',
          last4: String(randomNumber(1000, 9999)),
          transactionId: generatePrefixedId('txn'),
          paid: true,
        },
        shippingAddress: {
          street: `${randomNumber(100, 999)} Innovation Way`,
          city: 'San Francisco',
          state: 'CA',
          postalCode: '94107',
          country: 'US',
        },
        tracking: {
          carrier: 'FedEx Priority',
          trackingNumber: `FX-${randomNumber(1000000000, 9999999999)}`,
          estimatedDelivery: new Date(Date.now() + 2 * 86400000).toISOString(),
        },
        items: lineItems,
      };
    },
  },
  {
    id: 'blog_posts',
    name: 'Blog Articles & Comments',
    category: 'Content & Social',
    description: 'Content publication entity with author data, tag taxonomies, and engagement',
    defaultStatus: 200,
    generate: (count = 3) => {
      const titles = [
        'Architecting High-Throughput REST APIs with Express & Node',
        'Mastering Microservices Telemetry and Real-Time Circuit Breakers',
        'Zero-Trust API Security: OAuth2, Mutual TLS, and Token Scopes',
        'Optimizing PostgreSQL Queries for Millisecond Latencies',
      ];
      return Array.from({ length: Math.min(Math.max(count, 1), 10) }, (_, i) => ({
        id: generatePrefixedId('post'),
        title: titles[i % titles.length],
        slug: titles[i % titles.length].toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        excerpt: 'Explore practical engineering patterns for building resilient and observable backend architectures.',
        author: {
          name: `${randomItem(FIRST_NAMES)} ${randomItem(LAST_NAMES)}`,
          handle: '@core_engineer',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100',
        },
        stats: {
          views: randomNumber(1200, 8900),
          likes: randomNumber(94, 650),
          bookmarks: randomNumber(20, 180),
        },
        tags: ['architecture', 'api-gateway', 'performance'],
        publishedAt: new Date(Date.now() - (i + 1) * 86400000).toISOString(),
      }));
    },
  },
  {
    id: 'crypto_financial',
    name: 'Financial Ledger & Crypto Rates',
    category: 'Finance',
    description: 'Currency exchange rates, transaction entries, and cryptographic confirmations',
    defaultStatus: 200,
    generate: () => ({
      transactionId: generatePrefixedId('tx_sec'),
      blockHash: `0x${generateUuid().replace(/-/g, '')}`,
      type: 'transfer',
      status: 'confirmed',
      confirmations: randomNumber(12, 64),
      sender: {
        address: '0x71C...84B1',
        walletType: 'Enterprise Vault',
      },
      recipient: {
        address: '0x99A...12F4',
        name: 'Liquidity Provider Pool',
      },
      amount: randomFloat(1.25, 45.0, 4),
      asset: 'ETH',
      networkFee: 0.0021,
      fiatEquivalent: {
        currency: 'USD',
        estimatedValue: randomFloat(3200, 115000),
      },
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'devops_telemetry',
    name: 'DevOps Cluster Telemetry',
    category: 'DevOps & IoT',
    description: 'System health, CPU/memory saturation, microservices heartbeat, and error rates',
    defaultStatus: 200,
    generate: () => ({
      clusterId: 'us-west-kubernetes-01',
      environment: 'production',
      overallStatus: 'HEALTHY',
      uptimeSeconds: randomNumber(50000, 1200000),
      metrics: {
        cpuUtilizationPercent: randomFloat(22.5, 68.2, 1),
        memoryUtilizationPercent: randomFloat(41.0, 78.4, 1),
        networkIngressMbps: randomFloat(120.4, 840.1, 1),
        networkEgressMbps: randomFloat(95.2, 710.6, 1),
        activeTcpConnections: randomNumber(1850, 6200),
      },
      services: [
        { name: 'api-gateway', status: 'ONLINE', latencyP95Ms: 18, replicas: 6 },
        { name: 'auth-service', status: 'ONLINE', latencyP95Ms: 14, replicas: 4 },
        { name: 'metrics-collector', status: 'ONLINE', latencyP95Ms: 8, replicas: 3 },
        { name: 'database-read-replica', status: 'ONLINE', latencyP95Ms: 24, replicas: 5 },
      ],
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'error_400_validation',
    name: '400 Bad Request (Validation)',
    category: 'Error Envelopes',
    description: 'RFC 7807 problem details with detailed parameter-level validation errors',
    defaultStatus: 400,
    generate: () => ({
      type: 'https://errors.apihub.dev/validation-error',
      title: 'Bad Request',
      status: 400,
      detail: 'The provided request payload failed schema validation.',
      instance: `/api/requests/${generatePrefixedId('err')}`,
      code: 'ERR_SCHEMA_VALIDATION',
      invalidParams: [
        {
          field: 'email',
          reason: 'Must be a valid RFC 5322 email address format.',
          rejectedValue: 'user_without_domain',
        },
        {
          field: 'rateLimit',
          reason: 'Value must be an integer between 1 and 5000.',
          rejectedValue: -10,
        },
      ],
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'error_401_unauthorized',
    name: '401 Unauthorized (Auth Expired)',
    category: 'Error Envelopes',
    description: 'Standard token expiry or invalid bearer credentials error payload',
    defaultStatus: 401,
    generate: () => ({
      error: 'Unauthorized',
      message: 'Access token provided is expired, revoked, or signature is invalid.',
      statusCode: 401,
      errorCode: 'AUTH_TOKEN_EXPIRED',
      suggestedAction: 'Refresh bearer token via /api/auth/refresh using your refresh_token.',
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'error_403_forbidden',
    name: '403 Forbidden (Insufficient Perms)',
    category: 'Error Envelopes',
    description: 'Role-based access control restriction response with required scopes',
    defaultStatus: 403,
    generate: () => ({
      error: 'Forbidden',
      message: 'User does not possess sufficient role privileges to mutate this resource.',
      statusCode: 403,
      errorCode: 'INSUFFICIENT_PERMISSIONS',
      requiredRoles: ['super_admin', 'workspace_owner'],
      assignedRoles: ['developer_viewer'],
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'error_404_not_found',
    name: '404 Resource Not Found',
    category: 'Error Envelopes',
    description: 'Standard REST entity missing response with resource locator info',
    defaultStatus: 404,
    generate: () => ({
      error: 'Not Found',
      message: 'The requested resource entity could not be located on this server.',
      statusCode: 404,
      errorCode: 'RESOURCE_NOT_FOUND',
      resourceType: 'EndpointRoute',
      searchedIdentifier: generatePrefixedId('route'),
      timestamp: new Date().toISOString(),
    }),
  },
  {
    id: 'error_429_rate_limit',
    name: '429 Rate Limit Exceeded',
    category: 'Error Envelopes',
    description: 'Throttling quota enforcement with retry-after header simulation',
    defaultStatus: 429,
    generate: () => ({
      error: 'Too Many Requests',
      message: 'API rate limit threshold of 60 requests per minute has been exceeded.',
      statusCode: 429,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      limit: 60,
      remaining: 0,
      resetInSeconds: 28,
      retryAfter: new Date(Date.now() + 28000).toISOString(),
    }),
  },
  {
    id: 'error_500_server_error',
    name: '500 Internal Server Error',
    category: 'Error Envelopes',
    description: 'Internal server breakdown with correlation ID for debug tracing',
    defaultStatus: 500,
    generate: () => ({
      error: 'Internal Server Error',
      message: 'An unexpected exception occurred during database transaction commit.',
      statusCode: 500,
      errorCode: 'UPSTREAM_TRANSACTION_FAILED',
      correlationId: `trace-${generateUuid()}`,
      supportContact: 'https://apihub.internal/support/tickets',
      timestamp: new Date().toISOString(),
    }),
  },
];

/**
 * Generate mock data using a custom schema of fields
 */
export function generateFromCustomFields(
  fields: MockSchemaField[],
  count = 1,
  asArray = false
): any {
  const createSingle = () => {
    const item: Record<string, any> = {};
    fields.forEach((f) => {
      const key = f.name.trim() || 'field';
      item[key] = generateFieldValue(f.type);
    });
    return item;
  };

  if (!asArray || count <= 1) {
    return createSingle();
  }

  return Array.from({ length: Math.min(Math.max(count, 1), 50) }, () => createSingle());
}

/**
 * Generates simulated HTTP response headers
 */
export function generateMockHeaders(options: {
  status: number;
  latencyMs: number;
  contentType?: string;
  templateId?: string;
}): Record<string, string> {
  const dateStr = new Date().toUTCString();
  const etag = `W/"${generatePrefixedId('etag')}"`;

  const headers: Record<string, string> = {
    'content-type': options.contentType || 'application/json; charset=utf-8',
    'x-mock-engine': 'API-Hub-Mock-Simulator/v1.0',
    'x-simulation-latency': `${options.latencyMs}ms`,
    'x-mock-template': options.templateId || 'custom-schema',
    'cache-control': 'no-cache, no-store, must-revalidate',
    'access-control-allow-origin': '*',
    date: dateStr,
    etag,
  };

  if (options.status === 429) {
    headers['retry-after'] = '28';
    headers['x-ratelimit-limit'] = '60';
    headers['x-ratelimit-remaining'] = '0';
  }

  return headers;
}
