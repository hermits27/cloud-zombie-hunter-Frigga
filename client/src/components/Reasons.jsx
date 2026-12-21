// Explains why something is a zombie, and shows any extra warnings.
export function Reasons({ resource }) {
  const { reasons, warnings, status, keepReason } = resource;

  return (
    <ul className="reasons">
      {reasons.map((reason) => (
        <li key={reason.rule}>{reason.message}</li>
      ))}
      {warnings.map((warning) => (
        <li className="warning" key={warning}>
          {warning}
        </li>
      ))}
      {status === 'kept' && <li>Reason to keep: {keepReason}</li>}
    </ul>
  );
}
