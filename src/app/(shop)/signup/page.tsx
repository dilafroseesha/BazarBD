import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getSessionUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(next?.startsWith("/") ? next : user.role === "admin" ? "/admin" : "/account");

  return (
    <div className="container-shell flex min-h-[70vh] items-center justify-center py-8">
      <AuthForm mode="signup" next={next} />
    </div>
  );
}
