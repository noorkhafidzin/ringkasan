import { requireAuth } from "@/lib/auth";
import { BottomNav } from "@/components/nav/bottom-nav";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return (
    <>
      <main className="min-h-screen pb-24">{children}</main>
      <BottomNav />
    </>
  );
}
