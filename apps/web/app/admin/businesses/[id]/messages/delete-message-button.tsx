"use client";

export function DeleteMessageButton() {
  return <button type="submit" className="secondary" onClick={event => { if (!window.confirm("Delete this message?")) event.preventDefault(); }}>Delete</button>;
}
