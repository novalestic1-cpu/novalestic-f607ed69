import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { NovalesticLogo } from "@/novalestic/components/NovalesticLogo";
import { AdminDashboard } from "@/novalestic/admin/AdminDashboard";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/admin")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Admin — Novalestic Jewellers" },
      { name: "description", content: "Private administration area for Novalestic Jewellers." },
      { property: "og:title", content: "Admin — Novalestic Jewellers" },
      { property: "og:description", content: "Private administration area for Novalestic Jewellers." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Status = "loading" | "signed-out" | "denied" | "admin";

function AdminPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const check = async () => {
      const { data } = await supabase.auth.getUser();
      if (!active) return;
      const u = data.user;
      setUser(u);
      if (!u) return setStatus("signed-out");
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: u.id, _role: "admin" });
      if (active) setStatus(isAdmin ? "admin" : "denied");
    };
    void check();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT") void check();
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const signIn = async () => {
    setError(null);
    // Native Supabase Google OAuth against the owner's own Supabase project.
    // Requires the Google provider to be enabled on that project (Auth → Providers)
    // with a Google Cloud OAuth Client ID/Secret, and /admin in its redirect URLs.
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/admin`,
        queryParams: { prompt: "select_account" },
      },
    });
    if (error) setError("Google sign-in didn't complete. Please try again.");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setStatus("signed-out");
  };

  if (status === "admin")
    return (
      <>
        <AdminDashboard email={user?.email ?? ""} onSignOut={signOut} />
        <Toaster />
      </>
    );

  return (
    <main className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-[1.5rem] bg-card shadow-soft p-8 sm:p-10 text-center">
        <div className="flex justify-center mb-6">
          <NovalesticLogo />
        </div>
        <p className="eyebrow mb-3">Admin</p>

        {status === "loading" && <p className="text-sm text-muted-foreground">Checking access…</p>}

        {status === "signed-out" && (
          <>
            <h1 className="font-serif-luxury text-3xl text-foreground mb-3">Sign in</h1>
            <p className="text-sm text-muted-foreground mb-8">
              Admin access is limited to the store owner's Google account.
            </p>
            <button
              type="button"
              onClick={signIn}
              className="w-full rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Continue with Google
            </button>
            {error && <p className="text-sm text-destructive mt-4">{error}</p>}
          </>
        )}

        {status === "denied" && (
          <>
            <h1 className="font-serif-luxury text-3xl text-foreground mb-3">No access</h1>
            <p className="text-sm text-muted-foreground mb-8">
              {user?.email} is not an admin account.
            </p>
            <button type="button" onClick={signOut} className="text-sm underline text-foreground">
              Sign out and use another account
            </button>
          </>
        )}

        <div className="mt-8">
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">
            ← Back to the shop
          </Link>
        </div>
      </div>
    </main>
  );
}
