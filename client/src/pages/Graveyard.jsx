import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { ActionDialog } from '../components/ActionDialog.jsx';
import { LoadState } from '../components/LoadState.jsx';
import { useLoad } from '../hooks/useLoad.js';
import { describe, formatDate, formatRupees } from '../utils/format.js';

export function Graveyard() {
  const { data, error, loading, reload } = useLoad(api.getGraveyard);
  const [chosen, setChosen] = useState(null);
  const [message, setMessage] = useState('');

  const close = () => setChosen(null);
  const finish = (text) => {
    close();
    setMessage(text);
    reload();
  };

  return (
    <section className="page">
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
            {data.resources.map((resource) => (
              <li key={resource.id}>
                <div className="stone">
                  <h2>{resource.name}</h2>
                  <p>{describe(resource)}</p>
                  <p>Buried {formatDate(resource.buriedAt)}</p>
                  <p className="stone-saving">{formatRupees(resource.savedInr)} saved</p>
                </div>
                <button
                  type="button"
                  className="button-quiet"
                  aria-label={`Resurrect ${resource.name}`}
                  onClick={() => setChosen(resource)}
                >
                  Resurrect
                </button>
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
