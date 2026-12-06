import { useState } from "react";

export default function Avatar({ user, size = 40, className = "" }) {
  const [failed, setFailed] = useState(false);
  const initials = (user?.name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.38 };

  if (user?.photo && !failed) {
    return <img src={user.photo} alt={user.name} onError={() => setFailed(true)} style={style} className={`shrink-0 rounded-full border border-line object-cover ${className}`} />;
  }
  return (
    <span style={style} className={`grid shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/10 font-bold text-accent ${className}`}>
      {initials}
    </span>
  );
}
