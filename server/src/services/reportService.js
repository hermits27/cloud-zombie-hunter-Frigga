import { Resource } from '../models/Resource.js';
import { costPerSecond, savedSinceBurial, totalMonthlyCost, totalSaved } from './money.js';
import { toView } from './resourceService.js';

const WORST_ZOMBIES_SHOWN = 5;

export async function getDashboard(now = new Date()) {
  const all = await Resource.find().sort({ monthlyCostInr: -1, name: 1 }).lean();
  const buried = all.filter((resource) => resource.status === 'buried');
  const standing = all.filter((resource) => resource.status !== 'buried');
  const zombies = standing.map((resource) => toView(resource, now)).filter((view) => view.isZombie);
  const monthlyWasteInr = totalMonthlyCost(zombies);

  return {
    resourceCount: standing.length,
    zombieCount: zombies.length,
    buriedCount: buried.length,
    monthlyWasteInr,
    wastePerSecondInr: costPerSecond(monthlyWasteInr),
    savedInr: totalSaved(buried, now),
    worstZombies: zombies.slice(0, WORST_ZOMBIES_SHOWN),
  };
}

export async function getGraveyard(now = new Date()) {
  const buried = await Resource.find({ status: 'buried' }).sort({ buriedAt: -1 }).lean();

  return {
    savedInr: totalSaved(buried, now),
    savedPerMonthInr: buried.reduce((sum, resource) => sum + resource.costAtBurialInr, 0),
    resources: buried.map((resource) => ({
      ...toView(resource, now),
      savedInr: savedSinceBurial(resource, now),
    })),
  };
}
