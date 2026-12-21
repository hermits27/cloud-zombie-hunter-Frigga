import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { ActionDialog } from '../components/ActionDialog.jsx';
import { LoadState } from '../components/LoadState.jsx';
import { useFarewell } from '../hooks/useFarewell.js';
import { useLoad } from '../hooks/useLoad.js';
import { describe, formatDate, formatRupees } from '../utils/format.js';

export function Graveyard() {
  const { data, error, loading, reload } = useLoad(api.getGraveyard);
  const { leaving, sayFarewell } = useFarewell(reload);
  const [chosen, setChosen] = useState(null);
  const [message, setMessage] = useState('');

  const close = () => setChosen(null);
  const finish = (text) => {
    close();
    setMessage(text);
    sayFarewell('resurrect', chosen);
  };

  return (
    <section className="page cemetery">
      <h1>Graveyard</h1>
      <p className="toast" role="status">
        {message}
      </p>
      <LoadState loading={loading && !data} error={error} onRetry={reload} />

      {data?.resources.length === 0 && (
        <p>
          Nothing is buried yet. <Link to="/">Pick a zombie from the dashboard</Link> to start
          saving.
        </p>
      )}

      {data?.resources.length > 0 && (
        <>
          <p className="lead">
            {formatRupees(data.savedInr)} saved so far, and {formatRupees(data.savedPerMonthInr)}{' '}
            more for every month they stay buried.
          </p>
          <ul className="graves">
            {data.resources.map((resource, index) => (
              <li key={resource.id} style={{ '--order': index }}>
                <div className={`stone ${leaving?.id === resource.id ? 'is-leaving' : ''}`}>
                  <h2>{resource.name}</h2>
                  <p>{describe(resource)}</p>
                  <p>Buried {formatDate(resource.buriedAt)}</p>
                  <p className="stone-saving">{formatRupees(resource.savedInr)} saved</p>
                </div>
                <div className="grave-soil">
                  <button
                    type="button"
                    className="button-quiet"
                    disabled={leaving !== null}
                    aria-label={`Resurrect ${resource.name}`}
                    onClick={() => setChosen(resource)}
                  >
                    Resurrect
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {chosen && (
        <ActionDialog kind="resurrect" resource={chosen} onClose={close} onDone={finish} />
      )}
    </section>
  );
}
