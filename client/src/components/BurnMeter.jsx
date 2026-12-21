import { useBurnedMoney } from '../hooks/useBurnedMoney.js';
import { formatRupees } from '../utils/format.js';

const SECONDS_IN_DAY = 86_400;

export function BurnMeter({ perSecond }) {
  const burned = useBurnedMoney(perSecond);
  const [whole, decimals] = burned.toFixed(4).split('.');

  return (
    <div className="meter">
      <p>Burned by zombies since you opened this page</p>
      {/* Hidden from screen readers, which would read out every change. */}
      <div className="meter-window" aria-hidden="true">
        <span className="meter-symbol">₹</span>
        {[...whole.padStart(3, '0')].map((digit, index) => (
          <span className="meter-digit" key={`whole-${index}`}>
            {digit}
          </span>
        ))}
        <span className="meter-symbol">.</span>
        {[...decimals].map((digit, index) => (
          <span className="meter-digit meter-digit-decimal" key={`decimal-${index}`}>
            {digit}
          </span>
        ))}
      </div>
      <p>That is {formatRupees(perSecond * SECONDS_IN_DAY)} every day.</p>
    </div>
  );
}
