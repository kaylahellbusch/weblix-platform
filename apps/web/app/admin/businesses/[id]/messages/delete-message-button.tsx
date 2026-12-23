"use client";

export function DeleteMessageButton() {
  return <button type="submit" className="secondary" onClick={event => { if (!window.confirm("Delete this message?")) event.preventDefault(); }}>Delete</button>;
}

export function DeleteBusyMessagesButton({ count }: { count: number }) {
  return <button type="submit" className="secondary" onClick={event => { if (!window.confirm(`Permanently delete all ${count} busy-period messages shown here, including unread ones?`)) event.preventDefault(); }}>Delete all {count} shown</button>;
}
