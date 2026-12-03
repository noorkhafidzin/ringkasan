import { requireAuth } from "@/lib/auth";
import { AppShell } from "@/components/nav/app-shell";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  return <AppShell>{children}</AppShell>;
}
