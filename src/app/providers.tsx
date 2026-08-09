import { QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

import { ToastProvider } from "@shared/ui/toast";
import { queryClient } from "@shared/api";

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider />
      {children}
    </QueryClientProvider>
  );
}
