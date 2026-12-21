import { Resource } from '../models/Resource.js';
import { conflict } from '../utils/AppError.js';
import { DAY_IN_MS } from '../utils/dates.js';

// Dates are counted back from today, so the demo always looks the same.
function buildSampleData(now) {
  const daysAgo = (days) => new Date(now.getTime() - days * DAY_IN_MS);

  return [
    { name: 'old-demo-server', provider: 'aws', type: 'server', monthlyCostInr: 12400, avgCpuPercent: 2, lastUsedAt: daysAgo(45) },
    { name: 'black-friday-db', provider: 'aws', type: 'database', owner: 'Neha', monthlyCostInr: 9800, avgCpuPercent: 1.5, lastUsedAt: daysAgo(24) },
    { name: 'ml-experiment-3', provider: 'gcp', type: 'server', owner: 'Rahul', monthlyCostInr: 7600, avgCpuPercent: 3, lastUsedAt: daysAgo(6) },
    { name: 'staging-lb-2024', provider: 'azure', type: 'load_balancer', monthlyCostInr: 2100, lastUsedAt: daysAgo(90) },
    { name: 'backup-disk-copy', provider: 'aws', type: 'disk', owner: 'Priya', monthlyCostInr: 1850, attached: false, lastUsedAt: daysAgo(61) },
    { name: 'spare-public-ip', provider: 'gcp', type: 'ip_address', monthlyCostInr: 320, attached: false },

    { name: 'checkout-api', provider: 'aws', type: 'server', owner: 'Asha', monthlyCostInr: 18500, avgCpuPercent: 47, lastUsedAt: now },
    { name: 'orders-db', provider: 'aws', type: 'database', owner: 'Asha', monthlyCostInr: 14200, avgCpuPercent: 38, lastUsedAt: now },
    { name: 'main-load-balancer', provider: 'aws', type: 'load_balancer', owner: 'Vikram', monthlyCostInr: 2400, lastUsedAt: now },

    { name: 'disaster-recovery-db', provider: 'azure', type: 'database', owner: 'Vikram', monthlyCostInr: 6200, avgCpuPercent: 1, lastUsedAt: daysAgo(40), status: 'kept', keepReason: 'Needed if the main region fails', keptAt: daysAgo(5) },

    { name: 'hackathon-server', provider: 'gcp', type: 'server', monthlyCostInr: 5400, avgCpuPercent: 0.4, lastUsedAt: daysAgo(80), status: 'buried', buriedAt: daysAgo(21), costAtBurialInr: 5400 },
    { name: 'intern-test-disk', provider: 'aws', type: 'disk', monthlyCostInr: 900, attached: false, lastUsedAt: daysAgo(120), status: 'buried', buriedAt: daysAgo(48), costAtBurialInr: 900 },
  ];
}

export async function insertSampleData() {
  if (await Resource.exists({})) {
    throw conflict('Sample data can only be added when there are no resources');
  }
  const added = await Resource.insertMany(buildSampleData(new Date()));
  return added.length;
}
