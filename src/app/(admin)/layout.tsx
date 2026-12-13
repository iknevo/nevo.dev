import Cursor from "@/src/components/cursor";
import ScrollProgressIndicator from "@/src/components/scroll-progress-indicator";
import { AdminHeader } from "@/src/features/components/admin-header";
import AdminNav from "@/src/features/components/admin-nav";
import SheetsProvider from "@/src/providers/sheets-provider";

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  return (
    <div className="dark short:pb-4 flex min-h-svh flex-col pb-16">
      <div className="container flex flex-1 flex-col">
        <AdminHeader />
        <AdminNav />
        <main className="short:pt-6 short:md:pt-8 flex flex-1 flex-col pt-12 md:pt-16">
          {children}
        </main>
      </div>
      <SheetsProvider />
      <ScrollProgressIndicator />
      <Cursor />
    </div>
  );
}
