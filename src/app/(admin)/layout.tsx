import ScrollProgressIndicator from "@/src/components/scroll-progress-indicator";
import { AdminHeader } from "@/src/features/components/admin-header";
import AdminNav from "@/src/features/components/admin-nav";
import SheetsProvider from "@/src/providers/sheets-provider";

type Props = {
  children: React.ReactNode;
};

export default function Layout({ children }: Props) {
  return (
    <div className="dark min-h-screen px-6 pb-24 md:px-0">
      <div className="container">
        <AdminHeader />
        <AdminNav />
        <div className="pt-12 md:pt-16">{children}</div>
      </div>
      <SheetsProvider />
      <ScrollProgressIndicator />
    </div>
  );
}
