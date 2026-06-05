import { LEAD_SOURCES, LEAD_STATUSES, type LeadSource, type LeadStatus } from '../models/Lead.js';

type SeedLead = {
  name: string;
  email: string;
  phone: string;
  company: string;
  status: LeadStatus;
  source: LeadSource;
  notes: string;
  value: number;
  createdAt: Date;
  activities: { type: string; message: string; at: Date }[];
};

const FIRST_NAMES = [
  'Olivia', 'Liam', 'Emma', 'Noah', 'Ava', 'Ethan', 'Sophia', 'Mason', 'Isabella', 'Lucas',
  'Mia', 'Logan', 'Amelia', 'James', 'Harper', 'Benjamin', 'Evelyn', 'Henry', 'Abigail', 'Daniel',
  'Priya', 'Arjun', 'Mei', 'Carlos', 'Fatima', 'Yuki', 'Omar', 'Sofia', 'Wei', 'Aisha',
];

const LAST_NAMES = [
  'Anderson', 'Martinez', 'Thompson', 'Garcia', 'Robinson', 'Clark', 'Rodriguez', 'Lewis', 'Lee',
  'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Patel', 'Nguyen',
  'Kim', 'Khan', 'Silva', 'Costa', 'Tanaka', 'Hassan', 'Singh', 'Chen', 'Lopez', 'Murphy',
];

const COMPANIES = [
  'Acme Corp', 'Globex Industries', 'Initech', 'Umbrella Co', 'Stark Solutions', 'Wayne Enterprises',
  'Hooli', 'Pied Piper', 'Soylent Systems', 'Wonka Labs', 'Cyberdyne', 'Massive Dynamic',
  'Vandelay Imports', 'Gekko & Co', 'Aperture Science', 'Nakatomi Trading', 'Tyrell Group',
  'Oscorp', 'Dunder Mifflin', 'Prestige Worldwide', 'Bluth Company', 'Wernham Hogg',
  'Vehement Capital', 'Sterling Cooper', 'Los Pollos Holdings', 'Strickland Propane',
];

function pick<T>(arr: readonly T[], i: number): T {
  return arr[i % arr.length];
}

function rand(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const STATUS_WEIGHTS: Record<LeadStatus, number> = {
  new: 0.28,
  contacted: 0.24,
  qualified: 0.2,
  converted: 0.16,
  lost: 0.12,
};

function weightedStatus(r: number): LeadStatus {
  let acc = 0;
  for (const s of LEAD_STATUSES) {
    acc += STATUS_WEIGHTS[s];
    if (r <= acc) return s;
  }
  return 'new';
}

export function generateSampleLeads(count = 64): SeedLead[] {
  const leads: SeedLead[] = [];
  const now = Date.now();

  for (let i = 0; i < count; i++) {
    const first = pick(FIRST_NAMES, i * 7 + 3);
    const last = pick(LAST_NAMES, i * 5 + 1);
    const company = pick(COMPANIES, i * 3 + 2);
    const domain = company.toLowerCase().replace(/[^a-z]+/g, '') + '.com';
    const status = weightedStatus(rand(i + 1));
    const source = pick(LEAD_SOURCES, i * 2 + 1);

    // Spread creation dates across the last ~210 days for nice growth charts.
    const daysAgo = Math.floor(rand(i + 11) * 210);
    const createdAt = new Date(now - daysAgo * 24 * 60 * 60 * 1000);

    const value =
      status === 'converted'
        ? 4000 + Math.floor(rand(i + 21) * 40000)
        : status === 'qualified'
          ? 2000 + Math.floor(rand(i + 31) * 20000)
          : Math.floor(rand(i + 41) * 8000);

    const activities: SeedLead['activities'] = [
      { type: 'created', message: 'Lead created in the system', at: createdAt },
    ];
    if (status !== 'new') {
      activities.push({
        type: 'contacted',
        message: 'Initial outreach email sent',
        at: new Date(createdAt.getTime() + 2 * 86400000),
      });
    }
    if (status === 'qualified' || status === 'converted') {
      activities.push({
        type: 'status_changed',
        message: 'Marked as qualified after discovery call',
        at: new Date(createdAt.getTime() + 6 * 86400000),
      });
    }
    if (status === 'converted') {
      activities.push({
        type: 'status_changed',
        message: `Deal closed — $${value.toLocaleString()} contract signed`,
        at: new Date(createdAt.getTime() + 14 * 86400000),
      });
    }
    if (status === 'lost') {
      activities.push({
        type: 'status_changed',
        message: 'Marked as lost — chose a competitor',
        at: new Date(createdAt.getTime() + 9 * 86400000),
      });
    }

    leads.push({
      name: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@${domain}`,
      phone: `+1 (${200 + (i % 700)}) ${100 + (i % 800)}-${1000 + (i % 8999)}`,
      company,
      status,
      source,
      value,
      notes:
        status === 'converted'
          ? 'High-value account. Schedule quarterly check-ins.'
          : status === 'qualified'
            ? 'Budget confirmed. Waiting on procurement sign-off.'
            : status === 'lost'
              ? 'Re-engage next fiscal year.'
              : 'Awaiting first response.',
      createdAt,
      activities,
    });
  }

  return leads;
}
