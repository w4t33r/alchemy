import { TopNavbar } from "@/components/top-navbar";

export default function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopNavbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}
