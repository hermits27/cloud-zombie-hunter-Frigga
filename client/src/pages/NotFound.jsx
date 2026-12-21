import { Link } from 'react-router';

export function NotFound() {
  return (
    <section className="page">
      <h1>This page does not exist</h1>
      <p>
        <Link to="/">Go to the dashboard</Link>
      </p>
    </section>
  );
}
