import { useState } from 'react';
import { api } from '../api/client.js';
import { PROVIDER_LABELS, TYPE_LABELS } from '../utils/format.js';
import { DataGuide } from './DataGuide.jsx';
import { Dialog } from './Dialog.jsx';

const EMPTY = {
  name: '',
  provider: 'aws',
  type: 'server',
  owner: '',
  monthlyCostInr: '',
  avgCpuPercent: '',
  lastUsedAt: '',
  attached: true,
};

const hasCpu = (type) => ['server', 'database'].includes(type);
const isAttachable = (type) => ['disk', 'ip_address'].includes(type);

function toFormValues(resource) {
  if (!resource) return EMPTY;
  return {
    ...Object.fromEntries(Object.keys(EMPTY).map((key) => [key, resource[key] ?? ''])),
    lastUsedAt: resource.lastUsedAt?.slice(0, 10) ?? '',
  };
}

// Inputs always give text. The API wants numbers, and null for "unknown".
function toRequestBody(values) {
  return {
    ...values,
    monthlyCostInr: values.monthlyCostInr === '' ? null : Number(values.monthlyCostInr),
    avgCpuPercent:
      hasCpu(values.type) && values.avgCpuPercent !== '' ? Number(values.avgCpuPercent) : null,
    lastUsedAt: values.lastUsedAt || null,
    attached: isAttachable(values.type) ? values.attached : true,
  };
}

function Options({ labels }) {
  return Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}

export function ResourceForm({ resource, onClose, onDone }) {
  const [values, setValues] = useState(() => toFormValues(resource));
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (event) => {
    const { name, type, checked, value } = event.target;
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }));
  };

  const errorFor = (field) => error?.details.find((detail) => detail.field === field)?.message;

  // Settings every input needs, including the link to its error message.
  const inputProps = (field) => ({
    name: field,
    value: values[field],
    onChange: change,
    'aria-invalid': errorFor(field) ? true : undefined,
    'aria-describedby': errorFor(field) ? `${field}-error` : undefined,
  });

  const fieldError = (field) =>
    errorFor(field) && (
      <span className="field-error" id={`${field}-error`}>
        {errorFor(field)}
      </span>
    );

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const body = toRequestBody(values);
      if (resource) await api.updateResource(resource.id, body);
      else await api.createResource(body);
      onDone(resource ? `Saved ${values.name}` : `Added ${values.name}`);
    } catch (caught) {
      setError(caught);
      setBusy(false);
    }
  }

  return (
    <Dialog title={resource ? `Edit ${resource.name}` : 'Add a resource'} onClose={onClose}>
      {/* The server checks every field and gives clear messages, so the
          browser's own pop-up messages are turned off. */}
      <form onSubmit={handleSubmit} noValidate>
        {error && (
          <p className="field-error" role="alert">
            {error.message}
          </p>
        )}
        <DataGuide />
        <div className="form-grid">
          <label className="field field-wide">
            Name
            <input {...inputProps('name')} />
            {fieldError('name')}
          </label>
          <label className="field">
            Provider
            <select {...inputProps('provider')}>
              <Options labels={PROVIDER_LABELS} />
            </select>
          </label>
          <label className="field">
            Type
            <select {...inputProps('type')}>
              <Options labels={TYPE_LABELS} />
            </select>
          </label>
          <label className="field">
            Monthly cost (₹)
            <input {...inputProps('monthlyCostInr')} type="number" min="0" step="any" />
            {fieldError('monthlyCostInr')}
          </label>
          <label className="field">
            Owner (optional)
            <input {...inputProps('owner')} />
            {fieldError('owner')}
          </label>
          <label className="field">
            Last used (optional)
            <input {...inputProps('lastUsedAt')} type="date" />
            {fieldError('lastUsedAt')}
          </label>
          {hasCpu(values.type) && (
            <label className="field">
              Average CPU % (optional)
              <input {...inputProps('avgCpuPercent')} type="number" min="0" max="100" step="any" />
              {fieldError('avgCpuPercent')}
            </label>
          )}
          {isAttachable(values.type) && (
            <label className="field-check">
              <input type="checkbox" name="attached" checked={values.attached} onChange={change} />
              Attached to a server
            </label>
          )}
        </div>
        <div className="button-row">
          <button type="submit" disabled={busy}>
            {resource ? 'Save changes' : 'Add resource'}
          </button>
          <button type="button" className="button-quiet" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
