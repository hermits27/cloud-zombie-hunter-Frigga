import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { ActionDialog } from '../components/ActionDialog.jsx';
import { BurnMeter } from '../components/BurnMeter.jsx';
import { LoadState } from '../components/LoadState.jsx';
import { Welcome } from '../components/Welcome.jsx';
import { ZombieRow } from '../components/ZombieRow.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { formatRupees } from '../utils/format.js';

function summarize({ zombieCount, resourceCount, monthlyWasteInr }) {
  if (zombieCount === 0) return 'No zombies found. Every resource looks alive.';

  const waste = formatRupees(monthlyWasteInr);
  return zombieCount === 1
    ? `1 of your ${resourceCount} resources looks dead, and still costs ${waste} a month.`
    : `${zombieCount} of your ${resourceCount} resources look dead, and still cost ${waste} a month.`;
}

export function Dashboard() {
  const { data, error, loading, reload } = useLoad(api.getDashboard);
  const [action, setAction] = useState(null);
  const [message, setMessage] = useState('');

  const finish = (text) => {
    setAction(null);
    setMessage(text);
    reload();
  };

  if (!data) {
    return (
      <section className="page">
        <LoadState loading={loading} error={error} onRetry={reload} />
      </section>
    );
  }

  if (data.resourceCount + data.buriedCount === 0) return <Welcome onLoaded={finish} />;

  const { worstZombies, zombieCount } = data;

  return (
    <>
      <section className="burn">
        <BurnMeter perSecond={data.wastePerSecondInr} />
        <div>
          <h1>{summarize(data)}</h1>
          <Link to="/graveyard">Burying has saved {formatRupees(data.savedInr)} so far</Link>
        </div>
      </section>

      <section className="page">
        <p className="toast" role="status">
          {message}
        </p>
        {zombieCount > 0 && (
          <>
            <h2>Most expensive zombies</h2>
            <ul className="zombie-list">
              {worstZombies.map((zombie) => (
                <ZombieRow
                  key={zombie.id}
                  zombie={zombie}
                  highestCost={worstZombies[0].monthlyCostInr}
                  onAction={(kind, resource) => setAction({ kind, resource })}
                />
              ))}
            </ul>
          </>
        )}
        {zombieCount > worstZombies.length && (
          <Link to="/resources?zombie=true">See all {zombieCount} zombies</Link>
        )}
      </section>

      {action && <ActionDialog {...action} onClose={() => setAction(null)} onDone={finish} />}
    </>
  );
}
