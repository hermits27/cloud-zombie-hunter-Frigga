import { describe, formatRupees } from '../utils/format.js';
import { Rack } from './Rack.jsx';
import { Reasons } from './Reasons.jsx';

const ACTION_LABELS = {
  edit: 'Edit',
  keep: 'Keep',
  bury: 'Bury',
  resurrect: 'Resurrect',
  delete: 'Delete',
};

function conditionOf(resource) {
  if (resource.status === 'buried') return 'Buried';
  if (resource.isZombie) return 'Zombie';
  return resource.status === 'kept' ? 'Kept' : 'Alive';
}

function actionsFor(resource) {
  if (resource.status === 'buried') return ['resurrect', 'delete'];
  return resource.isZombie ? ['edit', 'keep', 'bury', 'delete'] : ['edit', 'bury', 'delete'];
}

export function ResourceTable({ resources, onAction }) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Resource</th>
          <th scope="col">Condition</th>
          <th scope="col">Owner</th>
          <th scope="col" className="number">
            Cost a month
          </th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {resources.map((resource) => {
          const condition = conditionOf(resource);
          // The Owner column already shows this warning.
          const warnings = resource.warnings.filter((warning) => warning !== 'No owner');

          return (
            <tr key={resource.id}>
              <th scope="row">
                {resource.name}
                <span className="muted">{describe(resource)}</span>
              </th>
              <td>
                <div className="condition">
                  <Rack mood={condition.toLowerCase()} />
                  <div>
                    <strong>{condition}</strong>
                    <Reasons resource={{ ...resource, warnings }} />
                  </div>
                </div>
              </td>
              <td>{resource.owner || <span className="warning">No owner</span>}</td>
              <td className="number">{formatRupees(resource.monthlyCostInr)}</td>
              <td className="row-actions">
                {actionsFor(resource).map((kind) => (
                  <button
                    type="button"
                    className="button-link"
                    key={kind}
                    aria-label={`${ACTION_LABELS[kind]} ${resource.name}`}
                    onClick={() => onAction(kind, resource)}
                  >
                    {ACTION_LABELS[kind]}
                  </button>
                ))}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
