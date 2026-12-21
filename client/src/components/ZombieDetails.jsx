import { describe, formatRupees } from '../utils/format.js';
import { Reasons } from './Reasons.jsx';

// Explains the selected zombie and lets the user decide what happens to it.
export function ZombieDetails({ zombie, busy, onAction }) {
  return (
    <div className="details">
      <div aria-live="polite">
        <h2>
          {`${zombie.name} costs ${formatRupees(zombie.monthlyCostInr)} a month`}
        </h2>
        <p className="muted">{describe(zombie)}</p>
        <Reasons resource={zombie} />
      </div>
      <div className="button-row">
        <button
          type="button"
          disabled={busy}
          aria-label={`Bury ${zombie.name}`}
          onClick={() => onAction('bury', zombie)}
        >
          Bury
        </button>
        <button
          type="button"
          className="button-quiet"
          disabled={busy}
          aria-label={`Keep ${zombie.name}`}
          onClick={() => onAction('keep', zombie)}
        >
          Keep
        </button>
      </div>
    </div>
  );
}
