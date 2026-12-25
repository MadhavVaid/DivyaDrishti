import type { RiskLevel } from '../scamDetector';

interface RiskGaugeProps {
  score: number;
  level: RiskLevel;
  size?: 'md' | 'sm';
}

export function RiskGauge({ score, level, size = 'md' }: RiskGaugeProps) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div
      className={`gauge gauge-${level} ${size === 'sm' ? 'gauge-sm' : ''}`}
      role="img"
      aria-label={`Risk score ${clamped} out of 100, ${level} risk`}
    >
      <svg viewBox="0 0 120 120" className="gauge-svg">
        <circle className="gauge-track" cx="60" cy="60" r={radius} />
        <circle
          className="gauge-fill"
          cx="60"
          cy="60"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <div className="gauge-center">
        <span className="gauge-value">{clamped}</span>
        <span className="gauge-denom">/ 100</span>
      </div>
    </div>
  );
}
