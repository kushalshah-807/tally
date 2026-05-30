import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/sidebar";
import { MobileNav } from "@/components/layout/mobile-nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[240px_1fr]">
      <div className="hidden md:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar email={user.email ?? ""} />
        </div>
      </div>
      <MobileNav email={user.email ?? ""} />
      <main className="px-5 py-6 md:px-10 md:py-10">{children}</main>
    </div>
  );
}
