export default function Skeleton({ width, height, borderRadius, className = '', style = {} }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width: width || '100%',
        height: height || '20px',
        borderRadius: borderRadius || 'var(--radius-md)',
        ...style,
      }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="skeleton-card-wrapper">
      <Skeleton height="120px" />
    </div>
  );
}

export function SkeletonChart() {
  return <Skeleton height="300px" className="skeleton-chart" />;
}

export function SkeletonTable({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <Skeleton height="40px" width="100%" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} height="52px" width="100%" style={{ opacity: 1 - i * 0.15 }} />
      ))}
    </div>
  );
}
