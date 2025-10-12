// src/app/(app)/layout.tsx
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { TabsProvider } from "@/components/tabs/TabsContext";
import { SidebarProvider } from "@/context/SidebarContext";
import { TagsProvider } from "@/context/TagsContext";
import { FileSystemProvider } from "@/context/FileSystemContext";
import { NavigationProvider } from "@/context/NavigationContext";
import ClientLayout from "./ClientLayout";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return (
    <SidebarProvider>
      <TagsProvider>
        <NavigationProvider>
          <FileSystemProvider>
            <TabsProvider>
              <ClientLayout user={session?.user}>{children}</ClientLayout>
            </TabsProvider>
          </FileSystemProvider>
        </NavigationProvider>
      </TagsProvider>
    </SidebarProvider>
  );
}
