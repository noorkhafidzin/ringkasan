import { requireAuth } from "@/lib/auth";
import { PrintTheme } from "@/components/print/print-theme";

export default async function PrintLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <div className="print-doc min-h-screen bg-gray-100 text-gray-900">
      <PrintTheme />
      {children}
    </div>
  );
}
