"use client";

interface KIconProps {
  name: string;
  paths: number;
  className?: string;
}

export function KIcon({ name, paths, className = "" }: KIconProps) {
  return (
    <i className={`ki-duotone ${name} ${className}`.trim()}>
      {Array.from({ length: paths }, (_, i) => (
        <span key={i} className={`path${i + 1}`} />
      ))}
    </i>
  );
}
