import { useCallback, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../api/client.js';
import { ActionDialog } from '../components/ActionDialog.jsx';
import { Filters } from '../components/Filters.jsx';
import { ImportDialog } from '../components/ImportDialog.jsx';
import { LoadState } from '../components/LoadState.jsx';
import { ResourceForm } from '../components/ResourceForm.jsx';
import { ResourceTable } from '../components/ResourceTable.jsx';
import { useLoad } from '../hooks/useLoad.js';

export function Resources() {
  // Filters live in the address bar, so a filtered list can be shared.
  const [params, setParams] = useSearchParams();
  const query = params.toString();
  const load = useCallback(
    () => api.listResources(Object.fromEntries(new URLSearchParams(query))),
    [query],
  );
  const { data, error, loading, reload } = useLoad(load);

  const [action, setAction] = useState(null);
  const [message, setMessage] = useState('');

  const setFilter = (name, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    setParams(next, { replace: true });
  };

  const close = () => setAction(null);
  const finish = (text) => {
    close();
    setMessage(text);
    reload();
  };

  function renderDialog() {
    switch (action?.kind) {
      case undefined:
        return null;
      case 'add':
      case 'edit':
        return <ResourceForm resource={action.resource} onClose={close} onDone={finish} />;
      case 'import':
        return <ImportDialog onClose={close} onImported={reload} />;
      default:
        return <ActionDialog {...action} onClose={close} onDone={finish} />;
    }
  }

  return (
    <>
      <section className="page-top">
        <div className="page-heading">
          <h1>Resources</h1>
          <div className="button-row">
            <button type="button" onClick={() => setAction({ kind: 'add' })}>
              Add resource
            </button>
            <button
              type="button"
              className="button-quiet"
              onClick={() => setAction({ kind: 'import' })}
            >
              Upload CSV
            </button>
          </div>
        </div>
        <Filters params={params} onChange={setFilter} />
      </section>

      <section className="page">
        <p className="toast" role="status">
          {message}
        </p>
        <LoadState loading={loading && !data} error={error} onRetry={reload} />

        {data?.length > 0 && (
          <ResourceTable
            resources={data}
            onAction={(kind, resource) => setAction({ kind, resource })}
          />
        )}

        {data?.length === 0 && !query && <p>No resources yet. Add one, or upload a CSV file.</p>}
        {data?.length === 0 && query && (
          <>
            <p>No resources match these filters.</p>
            <button type="button" className="button-quiet" onClick={() => setParams({})}>
              Clear filters
            </button>
          </>
        )}
      </section>

      {renderDialog()}
    </>
  );
}
