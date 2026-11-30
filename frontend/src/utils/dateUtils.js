// Local timezone-safe Date utilities for ABHI BUS

export function getLocalTodayDateString(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return "";
  try {
    const cleanStr = String(dateStr).split("T")[0];
    const [y, m, d] = cleanStr.split("-").map(Number);
    if (!y || !m || !d) return dateStr;
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  } catch {
    return dateStr;
  }
}

export function getNextDays(count = 5) {
  const days = [];
  for (let i = 0; i < count; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dateStr = getLocalTodayDateString(d);
    days.push({
      dateStr,
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      dayNum: d.getDate(),
      dayName: d.toLocaleDateString("en-IN", { weekday: "short" }),
      monthName: d.toLocaleDateString("en-IN", { month: "short", year: "numeric" }).toUpperCase(),
    });
  }
  return days;
}
