import { useSystem } from '../context/SystemContext';

export function IosRoom() {
  const { lightOn, doorOpen, climate, alarmActive, sensors } = useSystem();
  const flameAlert = sensors.flame?.status === 'alarm';
  const pirActive = sensors.pir?.status === 'alarm';

  return (
    <svg viewBox="0 0 360 220" className="ios-room-svg" aria-hidden>
      <rect width="360" height="220" fill="#12141a" rx="12" />
      {/* floor */}
      <polygon points="30,170 180,200 330,170 180,140" fill="#2e2820" />
      {/* walls */}
      <polygon points="30,70 180,40 330,70 180,100" fill="#4a4438" />
      <polygon points="30,70 30,170 180,200 180,100" fill="#3a3632" />
      <polygon points="330,70 330,170 180,200 180,100" fill="#32302c" />
      {/* bed */}
      <rect x="220" y="130" width="70" height="35" rx="4" fill="#5a5548" />
      {/* desk */}
      <rect x="60" y="145" width="55" height="6" rx="2" fill="#6a5e4a" />
      <rect x="72" y="128" width="30" height="20" rx="2" fill="#1a4060" />
      {/* window */}
      <rect x="280" y="75" width="35" height="28" fill="#4080b0" opacity="0.7" />
      {/* door */}
      <g transform={`rotate(${doorOpen ? -55 : 0}, 55, 155)`}>
        <rect x="40" y="115" width="30" height="55" rx="2" fill="#5a4a38" />
        <circle cx="62" cy="142" r="2.5" fill="#d4a054" />
      </g>
      {/* lamp */}
      <circle cx="180" cy="52" r="8" fill={lightOn ? '#ffe8c0' : '#444'} />
      {lightOn && <ellipse cx="180" cy="120" rx="60" ry="35" fill="#d4a054" opacity="0.08" />}
      {/* fan */}
      <g transform="translate(95, 148)">
        <g className={climate.fanOn ? 'ios-fan-spin' : ''}>
          <circle r="10" fill="none" stroke="#666" strokeWidth="1.5" />
          <line x1="0" y1="-8" x2="0" y2="8" stroke="#888" strokeWidth="2" />
          <line x1="-8" y1="0" x2="8" y2="0" stroke="#888" strokeWidth="2" />
        </g>
      </g>
      {flameAlert && (
        <text x="180" y="25" textAnchor="middle" fill="#e85a5a" fontSize="11" fontWeight="bold">
          FLAME ALERT
        </text>
      )}
      {pirActive && (
        <text x="180" y="210" textAnchor="middle" fill="#e85a5a" fontSize="10">
          PERSON DETECTED
        </text>
      )}
      {alarmActive && <rect width="360" height="220" fill="#e85a5a" opacity="0.06" rx="12" />}
    </svg>
  );
}
