import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/");

  return (
    <div className="flex h-screen bg-[#0a0a0f] overflow-hidden">
      <Sidebar session={session} />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
