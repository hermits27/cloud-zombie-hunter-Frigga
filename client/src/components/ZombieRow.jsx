import { describe, formatRupees } from '../utils/format.js';
import { Reasons } from './Reasons.jsx';

export function ZombieRow({ zombie, highestCost, onAction }) {
  // The most expensive zombie gets a full bar. The others are compared to it.
  const barWidth = highestCost > 0 ? (zombie.monthlyCostInr / highestCost) * 100 : 0;

  return (
    <li className="zombie">
      <div>
        <h3>{zombie.name}</h3>
        <p className="muted">{describe(zombie)}</p>
        <Reasons resource={zombie} />
      </div>
      <div>
        <strong className="zombie-cost">{formatRupees(zombie.monthlyCostInr)}</strong> a month
        <div className="cost-bar" style={{ width: `${barWidth}%` }} />
      </div>
      <div className="button-row">
        <button
          type="button"
          aria-label={`Bury ${zombie.name}`}
          onClick={() => onAction('bury', zombie)}
        >
          Bury
        </button>
        <button
          type="button"
          className="button-quiet"
          aria-label={`Keep ${zombie.name}`}
          onClick={() => onAction('keep', zombie)}
        >
          Keep
        </button>
      </div>
    </li>
  );
}
