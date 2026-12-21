import { formatRupees } from '../utils/format.js';
import { Rack } from './Rack.jsx';

const SHORTEST = 78;
const EXTRA_FOR_HIGHEST_COST = 92;

// The most expensive zombie is the tallest. The others are compared to it.
function rackHeight(cost, highestCost) {
  const share = highestCost > 0 ? cost / highestCost : 0;
  return Math.round(SHORTEST + EXTRA_FOR_HIGHEST_COST * share);
}

export function ZombieYard({ zombies, selectedId, leaving, onSelect }) {
  const highestCost = Math.max(...zombies.map((zombie) => zombie.monthlyCostInr));

  return (
    <ul className="yard">
      {zombies.map((zombie, index) => {
        const farewell = leaving?.id === zombie.id ? leaving.kind : null;

        return (
          <li key={zombie.id} style={{ '--order': index }}>
            <button
              type="button"
              className="plot"
              aria-pressed={zombie.id === selectedId}
              onClick={() => onSelect(zombie.id)}
            >
              <span className={`plot-air ${farewell === 'bury' ? 'is-sinking' : ''}`}>
                <Rack
                  arms
                  mood={farewell === 'keep' ? 'kept' : 'zombie'}
                  height={rackHeight(zombie.monthlyCostInr, highestCost)}
                />
                {farewell === 'bury' && <span className="plot-stone" />}
              </span>
              <span className="plot-label">
                <span className="plot-name">{zombie.name}</span>
                <span>{formatRupees(zombie.monthlyCostInr)} a month</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
