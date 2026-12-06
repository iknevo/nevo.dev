import PageTransition from "@/src/components/page-transition";

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition skipWhenPreloading>{children}</PageTransition>;
}
