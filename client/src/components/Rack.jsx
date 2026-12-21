const FIRST_SLOT = 58;
const SLOT_GAP = 18;

function Eyes({ mood }) {
  if (mood === 'buried') {
    return <path className="rack-lashes" d="M22 32q9 8 18 0M60 32q9 8 18 0" />;
  }

  const sleepy = mood === 'zombie';
  return (
    <g className="rack-eyes">
      <circle className="rack-eye" cx="31" cy="30" r="12" />
      <circle className="rack-eye" cx="69" cy="30" r={sleepy ? 9 : 12} />
      <circle className="rack-pupil" cx="31" cy="32" r="4" />
      <circle className="rack-pupil" cx="69" cy="32" r="4" />
      {/* Heavy eyelids make it look half asleep. */}
      {sleepy && <path className="rack-body" d="M17 16h28v11H17zM58 18h22v10H58z" />}
    </g>
  );
}

/**
 * A server rack with a face. The mood is "zombie", "alive", "kept" or "buried".
 * Arms are for the big racks only, because they are too small to read in an icon.
 * It is only a picture, so the same information must also be written as text.
 */
export function Rack({ mood, height = 100, arms = false }) {
  const slots = [];
  for (let y = FIRST_SLOT; y < height - 8; y += SLOT_GAP) slots.push(y);

  // The picture is wider on both sides when it needs room for arms.
  const viewBox = arms ? `-20 0 140 ${height}` : `0 0 100 ${height}`;

  return (
    <svg className={`rack rack-${mood}`} viewBox={viewBox} aria-hidden="true">
      {arms && <path className="rack-arm" d="M4 60h-14v8M4 74h-14v8" />}
      <path className="rack-body" d={`M0 ${height}V10Q0 0 10 0h80q10 0 10 10v${height - 10}z`} />
      {slots.map((y) => (
        <rect className="rack-slot" key={y} x="16" y={y} width="68" height="6" />
      ))}
      <Eyes mood={mood} />
    </svg>
  );
}
