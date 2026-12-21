import { useState } from 'react';
import { api } from '../api/client.js';
import { formatRupees } from '../utils/format.js';
import { Dialog } from './Dialog.jsx';
import { Rack } from './Rack.jsx';

const ACTIONS = {
  keep: {
    button: 'Keep',
    mood: 'kept',
    title: (name) => `Keep ${name}?`,
    text: () => 'It will not be checked for the next 30 days. Write why you still need it.',
    run: (resource, reason) => api.keep(resource.id, reason),
    done: (name) => `Kept ${name} for 30 days`,
  },
  bury: {
    button: 'Bury',
    mood: 'buried',
    title: (name) => `Bury ${name}?`,
    text: (resource) =>
      'This only updates your list. It does not delete the real resource. ' +
      `Once that is switched off, you save ${formatRupees(resource.monthlyCostInr)} a month.`,
    run: (resource) => api.bury(resource.id),
    done: (name) => `Buried ${name}`,
  },
  resurrect: {
    button: 'Resurrect',
    mood: 'alive',
    title: (name) => `Resurrect ${name}?`,
    text: () => 'It goes back to your active resources and will be checked again.',
    run: (resource) => api.resurrect(resource.id),
    done: (name) => `Resurrected ${name}`,
  },
  delete: {
    button: 'Delete',
    title: (name) => `Delete the record of ${name}?`,
    text: () =>
      'Use this for records added by mistake. You cannot undo it, and it does not count as savings.',
    run: (resource) => api.deleteResource(resource.id),
    done: (name) => `Deleted ${name}`,
  },
};

export function ActionDialog({ kind, resource, onClose, onDone }) {
  const action = ACTIONS[kind];
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await action.run(resource, reason);
      onDone(action.done(resource.name));
    } catch (caught) {
      setError(caught.details?.[0]?.message ?? caught.message);
      setBusy(false);
    }
  }

  return (
    <Dialog title={action.title(resource.name)} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="dialog-message">
          {action.mood && <Rack mood={action.mood} />}
          <p>{action.text(resource)}</p>
        </div>
        {kind === 'keep' && (
          <label className="field">
            Reason
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={200}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
        )}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="button-row">
          <button type="submit" disabled={busy}>
            {action.button}
          </button>
          <button type="button" className="button-quiet" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
