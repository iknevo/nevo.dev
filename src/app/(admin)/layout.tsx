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
    <div className="dark min-h-screen pb-24">
      <div className="container">
        <AdminHeader />
        <AdminNav />
        <main className="pt-12 md:pt-16">{children}</main>
      </div>
      <SheetsProvider />
      <ScrollProgressIndicator />
      <Cursor />
    </div>
  );
}
