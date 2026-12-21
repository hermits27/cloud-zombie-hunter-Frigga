import { useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api/client.js';
import { Rack } from './Rack.jsx';

const WELCOME_RACKS = [
  { mood: 'alive', height: 118 },
  { mood: 'zombie', height: 164 },
  { mood: 'kept', height: 92 },
];

// Shown on the dashboard when there are no resources at all.
export function Welcome({ onLoaded }) {
  const [error, setError] = useState(null);

  async function addSampleData() {
    setError(null);
    try {
      await api.loadSampleData();
      onLoaded('Added sample data');
    } catch (caught) {
      setError(caught.message);
    }
  }

  return (
    <section className="scene scene-open">
      <div className="sky sky-welcome">
        <h1>Find the cloud resources everyone forgot</h1>
        <p className="lead">
          Add your servers, disks and databases. You will see which ones look unused, why, and what
          they cost you.
        </p>
        <div className="button-row">
          <button type="button" onClick={addSampleData}>
            Try it with sample data
          </button>
          <Link to="/resources">Add your own resources</Link>
        </div>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="yard yard-welcome">
        {WELCOME_RACKS.map(({ mood, height }, index) => (
          <span className="plot-air" key={mood} style={{ '--order': index }}>
            <Rack arms mood={mood} height={height} />
          </span>
        ))}
      </div>
    </section>
  );
}
