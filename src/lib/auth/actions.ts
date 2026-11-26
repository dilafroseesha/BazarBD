"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/data";
import { hashPassword, verifyPassword } from "./password";
import { createSession, destroySession } from "./session";

export type AuthState = { error?: string };

function safeNext(value: FormDataEntryValue | null): string | null {
  const next = typeof value === "string" ? value : "";
  if (!next.startsWith("/") || next.startsWith("//")) return null;
  return next;
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(formData.get("next"));

  if (!email || !password) return { error: "Enter your email and password." };

  const user = await db.findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { error: "That email and password combination is not correct." };
  }

  await createSession(user.id);
  redirect(next ?? (user.role === "admin" ? "/admin" : "/account"));
}

export async function signupAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const next = safeNext(formData.get("next"));

  if (name.length < 2) return { error: "Enter your full name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 6) return { error: "Use a password with at least 6 characters." };
  if (password !== confirm) return { error: "The passwords do not match." };

  const existing = await db.findUserByEmail(email);
  if (existing) return { error: "An account with this email already exists. Try logging in." };

  const user = await db.createUser({
    name,
    email,
    passwordHash: hashPassword(password),
    role: "customer",
  });

  await createSession(user.id);
  redirect(next ?? "/account");
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  redirect("/");
}
