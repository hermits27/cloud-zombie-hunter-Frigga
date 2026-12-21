import { Link } from 'react-router';
import { formatRupees } from '../utils/format.js';

// The moon grows as savings catch up with the money still being wasted.
export function SavingsMoon({ savedInr, monthlyWasteInr }) {
  const total = savedInr + monthlyWasteInr;
  const share = total > 0 ? savedInr / total : 0;

  return (
    <Link className="moon" to="/graveyard" style={{ '--share': share }}>
      <strong>{formatRupees(savedInr)}</strong> saved by burying
    </Link>
  );
}
