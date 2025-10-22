"use client";

import Image from "next/image";

const colorClasses = [
  "bg-light-primary text-primary",
  "bg-light-success text-success",
  "bg-light-warning text-warning",
  "bg-light-danger text-danger",
];

interface UserAvatarProps {
  src?: string;
  name: string;
  size?: string;
  colorIndex?: number;
}

export function UserAvatar({ src, name, size = "symbol-35px", colorIndex }: UserAvatarProps) {
  const initial = name.charAt(0).toUpperCase();
  const color = colorClasses[colorIndex ?? 0 % colorClasses.length];
  
  return (
    <div className={`symbol ${size} symbol-circle`}>
      {src ? (
        <Image alt={name} src={src} width="100" height="100" />
      ) : (
        <span className={`symbol-label ${color} fs-6 fw-bolder`}>{initial}</span>
      )}
    </div>
  );
}
