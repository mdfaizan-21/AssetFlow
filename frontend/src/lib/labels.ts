/** Turn a SCREAMING_SNAKE_CASE enum value into a Title Case label. */
export function enumLabel(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Derive display initials from a name or email. */
export function initials(value: string | undefined | null): string {
  if (!value) return "U";
  const base = value.includes("@") ? value.split("@")[0] : value;
  const parts = base.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]).join("");
  return (letters || base.slice(0, 2)).toUpperCase();
}

/** A friendly display name from an email local-part, e.g. "jane.doe" -> "Jane Doe". */
export function nameFromEmail(email: string | undefined | null): string {
  if (!email) return "Unknown";
  const local = email.split("@")[0];
  return local
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}
