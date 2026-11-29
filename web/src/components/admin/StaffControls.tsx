"use client";

import { startTransition, useActionState } from "react";
import { changeStaff } from "@/lib/actions/staff-admin";

const control =
  "min-h-11 border border-border-strong bg-surface-0 px-4 text-sm font-semibold text-text-primary transition-colors hover:border-green-500 disabled:cursor-not-allowed disabled:opacity-40";
const ROLES = [
  { value: "owner", label: "Owner" },
  { value: "manager", label: "Manager" },
  { value: "sales", label: "Sales" },
] as const;

/**
 * The owner's controls on one row of the Staff page. The page's own data is the truth: after each change the page
 * reloads its list, so the select and the buttons always show what is saved, never what was merely clicked.
 */
export function StaffControls({ id, name, role, active, alerts, self }: { id: string; name: string; role: string; active: boolean; alerts: boolean; self: boolean }) {
  const [state, dispatch, pending] = useActionState(changeStaff, null);
  const send = (fields: Record<string, string>, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    const data = new FormData();
    data.set("id", id);
    for (const [k, v] of Object.entries(fields)) data.set(k, v);
    startTransition(() => dispatch(data));
  };

  return (
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`role-${id}`}>
        Role for {name}
      </label>
      <select
        id={`role-${id}`}
        value={role}
        disabled={self || pending}
        onChange={(e) => {
          const next = ROLES.find((r) => r.value === e.target.value);
          if (next) send({ change: "role", role: next.value }, `Make ${name} ${next.label === "Owner" ? "an" : "a"} ${next.label}?`);
        }}
        className={control}
      >
        {ROLES.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>
      <button
        type="button"
        disabled={self || pending}
        onClick={() =>
          send(
            { change: "access", active: String(!active) },
            active ? `Pause ${name}'s access? They are signed out at once and cannot sign in until you restore it.` : undefined,
          )
        }
        className={control}
      >
        {active ? "Pause access" : "Restore access"}
      </button>
      <button type="button" disabled={pending} onClick={() => send({ change: "alerts", on: String(!alerts) })} className={control}>
        {alerts ? "Turn alerts off" : "Turn alerts on"}
      </button>
      {state?.error && (
        <p role="alert" className="w-full text-sm text-danger">
          {state.error}
        </p>
      )}
    </div>
  );
}
