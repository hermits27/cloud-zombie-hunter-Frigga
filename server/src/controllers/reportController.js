import { isDatabaseConnected } from '../config/db.js';
import { getDashboard, getGraveyard } from '../services/reportService.js';
import { insertSampleData } from '../services/sampleData.js';

export function health(req, res) {
  const connected = isDatabaseConnected();
  res.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    database: connected ? 'connected' : 'disconnected',
  });
}

export async function dashboard(req, res) {
  res.json(await getDashboard());
}

export async function graveyard(req, res) {
  res.json(await getGraveyard());
}

export async function loadSampleData(req, res) {
  res.status(201).json({ added: await insertSampleData() });
}
