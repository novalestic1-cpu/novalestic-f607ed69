import React from "react";
import { useShop } from "../context/ShopContext";
import { ProductCard } from "./ProductCard";

export const SavedView: React.FC = () => {
  const { products, wishlist, guest, setGuestDialogOpen, logoutGuest, navigateTo, settings, formatPrice } = useShop();
  const saved = products.filter((p) => wishlist.includes(p.id));
  const message = [
    "Hello NOVALESTIC JEWELLERS, I'd like to ask about my saved pieces:",
    ...saved.map((p) => `• ${p.title} — ${formatPrice(p.pricePKR)}`),
  ].join("\n");

  return (
    <main className="w-full bg-background min-h-screen pt-40 pb-24">
      <div className="shell">
        <p className="eyebrow mb-2">Saved pieces</p>
        <h1 className="font-serif-luxury text-4xl text-foreground">
          {guest ? `${guest.name}'s favourites` : "Your favourites"}
        </h1>
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          {guest ? (
            <button onClick={logoutGuest} className="text-muted-foreground underline">
              Not you? Sign out of guest profile
            </button>
          ) : (
            <button onClick={() => setGuestDialogOpen(true)} className="underline text-foreground">
              Continue as guest to save pieces
            </button>
          )}
        </div>

        {saved.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-muted-foreground">Tap the heart on any piece to save it here.</p>
            <button
              onClick={() => navigateTo("shop")}
              className="mt-6 rounded-full bg-primary text-primary-foreground px-6 py-3 text-sm font-medium"
            >
              Browse the collection
            </button>
          </div>
        ) : (
          <>
            <a
              href={`https://wa.me/${settings.whatsapp_number}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex rounded-full bg-emerald hover:bg-emerald-hover text-emerald-foreground px-6 py-3 text-sm font-medium"
            >
              Ask about these on WhatsApp
            </a>
            <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-6">
              {saved.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
};
