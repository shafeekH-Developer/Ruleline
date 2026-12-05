import { redirect } from "next/navigation";
import { getUserId } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Create account" };

export default async function RegisterPage() {
  if (await getUserId()) redirect("/dashboard");
  return <AuthForm initialMode="register" />;
}