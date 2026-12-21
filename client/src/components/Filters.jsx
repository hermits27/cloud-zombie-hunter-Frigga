import { TYPE_LABELS } from '../utils/format.js';

export function Filters({ params, onChange }) {
  const valueOf = (name) => params.get(name) ?? '';
  const handleChange = (event) => onChange(event.target.name, event.target.value);

  return (
    <div className="filters" role="search">
      <label className="field">
        Search name or owner
        <input
          type="search"
          name="search"
          maxLength={100}
          value={valueOf('search')}
          onChange={handleChange}
        />
      </label>
      <label className="field">
        Type
        <select name="type" value={valueOf('type')} onChange={handleChange}>
          <option value="">All types</option>
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Status
        <select name="status" value={valueOf('status')} onChange={handleChange}>
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="kept">Kept</option>
          <option value="buried">Buried</option>
        </select>
      </label>
      <label className="field">
        Show
        <select name="zombie" value={valueOf('zombie')} onChange={handleChange}>
          <option value="">Everything</option>
          <option value="true">Only zombies</option>
          <option value="false">Everything except zombies</option>
        </select>
      </label>
    </div>
  );
}
