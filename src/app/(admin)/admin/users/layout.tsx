import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

// Admin-only section (editors are sent back to the dashboard)
export default async function AdminOnlyLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if ((session?.user as { role?: string } | undefined)?.role !== "admin") {
    redirect("/admin");
  }
  return <>{children}</>;
}
