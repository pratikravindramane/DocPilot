const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium transition hover:-translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

export const ui = {
  btn: `${btn} border border-line bg-surface hover:border-accent`,
  primary: `${btn} bg-linear-to-br from-accent to-accent-2 text-white`,
  danger: `${btn} bg-red-600 text-white`,
  iconBtn: "grid place-items-center rounded-lg p-1.5 text-dim hover:bg-soft hover:text-ink",
  input: "w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm",
  field: "grid gap-1.5 text-xs font-medium",
  muted: "text-[13px] text-dim",
  error: "text-[13px] text-danger",
};