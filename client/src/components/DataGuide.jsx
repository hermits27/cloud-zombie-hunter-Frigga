const SOURCES = [
  ['Monthly cost', 'Your latest bill, or Cost Explorer.'],
  ['Average CPU', 'CloudWatch, CPUUtilization. Use the average of the last 14 days.'],
  [
    'Last used',
    'AWS has no single date for this. Check recent activity, or ask the team. Leave it empty if nobody knows.',
  ],
  [
    'Attached',
    'A disk with the status "Available" is not attached. For an IP address, check if it is linked to a server.',
  ],
  ['Owner', 'The Owner tag, if your team uses tags.'],
];

// The app trusts what the user enters, so this shows where to get correct values.
export function DataGuide() {
  return (
    <details className="data-guide">
      <summary>Where do I find these details?</summary>
      <p>
        In your cloud account. These are the AWS names. Azure and Google Cloud have the same
        details under billing and monitoring.
      </p>
      <dl>
        {SOURCES.map(([field, source]) => (
          <div key={field}>
            <dt>{field}</dt>
            <dd>{source}</dd>
          </div>
        ))}
      </dl>
      <p>The result is only as correct as the values you enter.</p>
    </details>
  );
}
