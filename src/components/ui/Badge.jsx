export default function Badge({ children, color, variant = 'filled', size = 'sm', icon, className = '' }) {
  const style = variant === 'filled'
    ? { backgroundColor: color ? `${color}20` : undefined, color: color || undefined, borderColor: color ? `${color}40` : undefined }
    : { borderColor: color || undefined, color: color || undefined };

  return (
    <span className={`badge badge-${variant} badge-${size} ${className}`} style={style}>
      {icon && <span className="badge-icon">{icon}</span>}
      {children}
    </span>
  );
}
