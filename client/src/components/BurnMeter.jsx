import { useBurnedMoney } from '../hooks/useBurnedMoney.js';
import { formatRupees } from '../utils/format.js';

const SECONDS_IN_DAY = 86_400;

export function BurnMeter({ perSecond }) {
  const burned = useBurnedMoney(perSecond);

  return (
    <div className="meter">
      <p>Burned by zombies since you opened this page</p>
      {/* Hidden from screen readers, which would read out every change. */}
      <div className="meter-number" aria-hidden="true">
        <span>₹</span>
        {/* Every digit has the same width, so the number does not shake. */}
        {[...burned.toFixed(4)].map((character, index) => (
          <span className={character === '.' ? '' : 'meter-digit'} key={index}>
            {character}
          </span>
        ))}
      </div>
      <p>That is {formatRupees(perSecond * SECONDS_IN_DAY)} every day.</p>
    </div>
  );
}
