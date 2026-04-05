import { useEffect, useRef, useState } from 'react';

export default function Card({ children, className = '', hover = true, delay = 0, style = {}, onClick }) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`card ${hover ? 'card-hover' : ''} ${isVisible ? 'card-visible' : ''} ${className}`}
      style={{ animationDelay: `${delay}ms`, ...style }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}
