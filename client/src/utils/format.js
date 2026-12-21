export const PROVIDER_LABELS = { aws: 'AWS', azure: 'Azure', gcp: 'Google Cloud', other: 'Other' };

export const TYPE_LABELS = {
  server: 'Server',
  disk: 'Disk',
  database: 'Database',
  load_balancer: 'Load balancer',
  ip_address: 'IP address',
};

const rupees = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatRupees = (amount) => rupees.format(amount);

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const describe = (resource) =>
  `${TYPE_LABELS[resource.type]} on ${PROVIDER_LABELS[resource.provider]}`;
