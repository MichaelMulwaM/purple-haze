import { useEffect, useState } from "react";

function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== "undefined" ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return isOnline;
}

function formatRoleLabel(role) {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Maintenance Admin";
  if (role === "resident") return "Resident";
  return "User";
}

export default function UserStatusPill({ currentUser, onClick }) {
  const isOnline = useOnlineStatus();

  if (!currentUser) return null;

  const displayName = currentUser.name || currentUser.email || "Account";
  const roleLabel = formatRoleLabel(currentUser.role);

  return (
    <button
      type="button"
      onClick={onClick}
      className="user-status-pill"
      title={isOnline ? "Online — connected" : "Offline — no internet connection"}
    >
      <span
        className={`status-dot ${isOnline ? "status-dot--online" : "status-dot--offline"}`}
        aria-label={isOnline ? "Online" : "Offline"}
      />
      <span className="status-name">{displayName}</span>
      <span className="status-divider" aria-hidden="true">|</span>
      <span className="status-role">{roleLabel}</span>
      <span className="status-caret" aria-hidden="true">▾</span>
    </button>
  );
}