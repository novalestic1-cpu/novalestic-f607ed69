import React from "react";
import { ArrowRight, Gem, MessageCircle, ShieldCheck, Truck } from "lucide-react";
import { useShop } from "../context/ShopContext";
import { ProductCard } from "./ProductCard";
import { CollectionLoading } from "./CollectionState";
import hero from "@/assets/home-hero.jpg";
import rings from "@/assets/cat-rings.jpg";
import earrings from "@/assets/cat-earrings.jpg";
import necklaces from "@/assets/cat-necklaces.jpg";
import bangles from "@/assets/cat-bangles.jpg";

const CATEGORIES = [
  { view: "rings", label: "Rings", img: rings, category: "rings" as const },
  { view: "earrings", label: "Earrings", img: earrings, category: "earrings" as const },
  { view: "necklaces", label: "Necklaces", img: necklaces, category: "necklaces" as const },
  {
    view: "bangles-bracelets",
    label: "Bangles & Bracelets",
    img: bangles,
    category: "bangles-bracelets" as const,
  },
];

export const HomeView: React.FC = () => {
  const { products, productsStatus, navigateTo, settings } = useShop();
  const featured = products.filter((p) => p.featured);
  const highlight = (featured.length ? featured : products).slice(0, 4);
  const newest = products.filter((p) => !highlight.includes(p)).slice(0, 4);
  const productCountByCategory = (category: string) =>
    products.filter((p) => p.category === category).length;

  return (
    <main className="w-full bg-background">
      {/* Hero */}
      <section className="relative pt-24 sm:pt-28">
        <div className="relative mx-auto max-w-[1600px] overflow-hidden sm:mx-4 sm:rounded-[2rem]">
          <img
            src={hero}
            alt="Emerald and diamond gold necklace on ivory silk"
            width={1600}
            height={1104}
            className="h-[78vh] min-h-[520px] w-full object-cover object-[70%_center]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/85 to-background/10 sm:bg-gradient-to-r sm:from-background/95 sm:via-background/40 sm:to-transparent" />
          <div className="absolute inset-0 flex items-end sm:items-center">
            <div className="shell w-full pb-12 sm:pb-0">
              <div className="max-w-xl">
                <p className="eyebrow mb-5">Novalestic Jewellers · Wah Cantt</p>
                <h1 className="font-serif-luxury text-5xl sm:text-7xl leading-[1.02] tracking-tight text-foreground">
                  Fine jewellery,
                  <br />
                  <em className="text-champagne">thoughtfully</em> chosen.
                </h1>
                <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md">
                  Rings, earrings, necklaces and bangles in gold and precious stones — for
                  everyday wear and life's special moments.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    onClick={() => navigateTo("shop")}
                    className="inline-flex items-center gap-2 rounded-full bg-primary text-primary-foreground px-7 py-3.5 text-sm font-medium hover:opacity-90 transition-opacity"
                  >
                    Shop the collection <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href={`https://wa.me/${settings.whatsapp_number}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-foreground/20 bg-card/70 backdrop-blur px-7 py-3.5 text-sm font-medium text-foreground hover:bg-card transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" /> Talk to us
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip — owner-confirmed facts only */}
      <section className="shell pt-10 sm:pt-14" aria-label="Shopping with Novalestic">
        <p className="text-center text-xs sm:text-sm font-medium tracking-wide text-muted-foreground">
          Cash on Delivery available <span className="text-champagne mx-2" aria-hidden="true">·</span>{" "}
          Delivery in 4–5 working days <span className="text-champagne mx-2" aria-hidden="true">·</span>{" "}
          7-day return &amp; exchange
        </p>
      </section>

      {/* Categories */}
      <section className="shell py-20 sm:py-28">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="eyebrow mb-3">Shop by category</p>
            <h2 className="font-serif-luxury text-4xl sm:text-5xl text-foreground">Find your piece</h2>
          </div>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {CATEGORIES.map((c) => {
            const comingSoon = productCountByCategory(c.category) === 0;
            return (
              <button
                key={c.view}
                onClick={() => navigateTo(c.view)}
                className="group relative overflow-hidden rounded-[1.25rem] text-left"
              >
                <img
                  src={c.img}
                  alt=""
                  width={800}
                  height={1008}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.04]"
                />
                {comingSoon && (
                  <span className="absolute top-3 left-3 rounded-full bg-card/90 backdrop-blur px-3 py-1 text-[10px] font-medium tracking-[0.12em] uppercase text-foreground">
                    Coming soon
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/70 to-transparent p-4 sm:p-6">
                  <span className="font-serif-luxury text-xl sm:text-2xl text-background">{c.label}</span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-background/80">
                    {comingSoon ? (
                      "Coming soon"
                    ) : (
                      <>
                        Explore <ArrowRight className="w-3 h-3" aria-hidden="true" />
                      </>
                    )}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Featured pieces */}
      {(productsStatus === "loading" || highlight.length > 0) && (
        <section className="bg-secondary/50 py-20 sm:py-28">
          <div className="shell">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="eyebrow mb-3">{featured.length ? "Featured" : "The collection"}</p>
                <h2 className="font-serif-luxury text-4xl sm:text-5xl text-foreground">Pieces we love</h2>
              </div>
              <button
                onClick={() => navigateTo("shop")}
                className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-champagne"
              >
                View all <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            {productsStatus === "loading" ? (
              <CollectionLoading count={4} />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
                {highlight.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Promise strip */}
      <section className="shell py-20 grid gap-10 sm:grid-cols-3">
        {[
          { icon: Gem, title: "Carefully selected", text: "Every piece is chosen for its quality, finish and lasting beauty." },
          { icon: ShieldCheck, title: "Honest guidance", text: "Ask us anything about metals, stones and sizing before you buy." },
          { icon: Truck, title: "Delivered across Pakistan", text: "We ship anywhere in Pakistan, or collect your piece from the shop in Wah Cantt." },
        ].map(({ icon: Icon, title, text }) => (
          <div key={title} className="text-center sm:text-left">
            <Icon className="w-6 h-6 text-champagne mx-auto sm:mx-0" aria-hidden="true" />
            <h3 className="mt-4 font-serif-luxury text-xl text-foreground">{title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{text}</p>
          </div>
        ))}
      </section>

      {/* New arrivals */}
      {newest.length > 0 && (
        <section className="shell pb-20 sm:pb-28">
          <p className="eyebrow mb-3">Just in</p>
          <h2 className="font-serif-luxury text-4xl sm:text-5xl text-foreground mb-10">New arrivals</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
            {newest.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* WhatsApp CTA */}
      <section className="shell pb-24">
        <div className="rounded-[2rem] bg-emerald text-emerald-foreground px-6 py-14 sm:px-14 text-center">
          <h2 className="font-serif-luxury text-3xl sm:text-5xl">Looking for something special?</h2>
          <p className="mt-4 text-emerald-foreground/80 max-w-lg mx-auto">
            Tell us what you're looking for and we'll help you find the right piece from our collection.
          </p>
          <a
            href={`https://wa.me/${settings.whatsapp_number}`}
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-background text-foreground px-7 py-3.5 text-sm font-medium hover:opacity-90"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" /> Chat on WhatsApp · {settings.whatsapp_display}
          </a>
        </div>
      </section>
    </main>
  );
};
