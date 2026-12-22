export type Task = { title: string; owner: string; due: string | null };
export type Recap = { tasks: Task[]; email: { subject: string; body: string }; truncated?: boolean };
export type Empty = { empty: true; reason: string };
