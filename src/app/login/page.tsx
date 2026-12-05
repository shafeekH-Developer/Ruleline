import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Log in" };

export default async function LoginPage() {
  // Already logged in? Go straight to the dashboard.
  if (await getUserId()) redirect("/dashboard");
  return <AuthForm initialMode="login" />;
}