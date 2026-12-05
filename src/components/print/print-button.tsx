"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintButton({ label = "Cetak / Simpan PDF" }: { label?: string }) {
  return (
    <Button type="button" size="sm" onClick={() => window.print()}>
      <Printer size={15} />
      {label}
    </Button>
  );
}
