"use client";

import { useActionState } from "react";
import { updatePasswordAction, type UpdatePasswordState } from "./actions";

const initialState: UpdatePasswordState = {};

export function UpdatePasswordForm() {
  const [state, action, pending] = useActionState(updatePasswordAction, initialState);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-700">New password</label>
        <input id="password" name="password" type="password" minLength={8} autoComplete="new-password" required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-blue-500 focus:border-blue-500 focus:ring" />
      </div>
      <div>
        <label htmlFor="confirmation" className="mb-1 block text-sm font-medium text-slate-700">Confirm password</label>
        <input id="confirmation" name="confirmation" type="password" minLength={8} autoComplete="new-password" required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm outline-none ring-blue-500 focus:border-blue-500 focus:ring" />
      </div>
      {state.error ? <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p> : null}
      <button type="submit" disabled={pending} className="w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-70">{pending ? "Updating..." : "Update password"}</button>
    </form>
  );
}
