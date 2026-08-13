import { cookies } from "next/headers";

import Header from "@/components/shared/header";
import Container from "@/components/ui/container";
import AppSidebar from "@/components/shared/sidebar/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar />

      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <Header />

        <main className="min-h-0 flex-1 overflow-y-auto pt-6 pb-8 print:!overflow-visible print:!py-0">
          <Container>{children}</Container>
        </main>
      </div>
    </SidebarProvider>
  );
}
