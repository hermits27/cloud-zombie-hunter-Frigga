import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { ActionDialog } from '../components/ActionDialog.jsx';
import { BurnMeter } from '../components/BurnMeter.jsx';
import { LoadState } from '../components/LoadState.jsx';
import { SavingsMoon } from '../components/SavingsMoon.jsx';
import { Welcome } from '../components/Welcome.jsx';
import { ZombieDetails } from '../components/ZombieDetails.jsx';
import { ZombieYard } from '../components/ZombieYard.jsx';
import { useFarewell } from '../hooks/useFarewell.js';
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
  const { leaving, sayFarewell } = useFarewell(reload);
  const [selectedId, setSelectedId] = useState(null);
  const [action, setAction] = useState(null);
  const [message, setMessage] = useState('');

  const finish = (text) => {
    setAction(null);
    setMessage(text);
    sayFarewell(action.kind, action.resource);
  };

  const showSampleData = (text) => {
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

  if (data.resourceCount + data.buriedCount === 0) return <Welcome onLoaded={showSampleData} />;

  const { worstZombies, zombieCount } = data;
  const selected = worstZombies.find((zombie) => zombie.id === selectedId) ?? worstZombies[0];

  return (
    <>
      <section className={selected ? 'scene' : 'scene scene-open'}>
        <div className="sky">
          <BurnMeter perSecond={data.wastePerSecondInr} />
          <h1>{summarize(data)}</h1>
          <SavingsMoon savedInr={data.savedInr} monthlyWasteInr={data.monthlyWasteInr} />
        </div>
        {selected && (
          <ZombieYard
            zombies={worstZombies}
            selectedId={selected.id}
            leaving={leaving}
            onSelect={setSelectedId}
          />
        )}
      </section>

      <section className="page">
        <p className="toast" role="status">
          {message}
        </p>
        {selected && (
          <ZombieDetails
            zombie={selected}
            busy={leaving !== null}
            onAction={(kind, resource) => setAction({ kind, resource })}
          />
        )}
        {zombieCount > worstZombies.length && (
          <p className="see-all">
            <Link to="/resources?zombie=true">See all {zombieCount} zombies</Link>
          </p>
        )}
      </section>

      {action && <ActionDialog {...action} onClose={() => setAction(null)} onDone={finish} />}
    </>
  );
}
