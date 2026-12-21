import { useState } from 'react';
import { api } from '../api/client.js';
import { DataGuide } from './DataGuide.jsx';
import { Dialog } from './Dialog.jsx';

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;

export function ImportDialog({ onClose, onImported }) {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const answer = await api.importCsv(file);
      setResult(answer);
      if (answer.imported > 0) onImported();
    } catch (caught) {
      setError(caught.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog title="Upload a CSV" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <p>
          Up to 500 rows and 1 MB. Not sure about the format?{' '}
          <a href="/sample-resources.csv" download>
            Download a sample file
          </a>
          .
        </p>
        <DataGuide />
        <label className="field">
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => setFile(event.target.files[0] ?? null)}
          />
        </label>

        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}

        {result && (
          <div className="import-result" role="status">
            <p>
              <strong>{plural(result.imported, 'resource')} added.</strong>{' '}
              {result.errors.length > 0 &&
                `${plural(result.errors.length, 'row')} skipped. Fix and upload only these:`}
            </p>
            <ul>
              {result.errors.map(({ row, messages }) => (
                <li key={row}>
                  Row {row}: {messages.join('. ')}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="button-row">
          <button type="submit" disabled={!file || busy}>
            {busy ? 'Uploading…' : 'Upload'}
          </button>
          <button type="button" className="button-quiet" onClick={onClose}>
            Close
          </button>
        </div>
      </form>
    </Dialog>
  );
}
