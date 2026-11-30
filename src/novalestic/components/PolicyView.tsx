import React from "react";
import { ArrowLeft } from "lucide-react";
import { useShop } from "../context/ShopContext";

type PolicyKind = "privacy" | "shipping" | "returns" | "terms";

interface PolicySection {
  title: string;
  paragraphs?: string[];
  bullets?: string[];
}

interface PolicyContent {
  title: string;
  eyebrow: string;
  intro: string;
  sections: PolicySection[];
}

const policies: Record<PolicyKind, PolicyContent> = {
  privacy: {
    title: "Privacy Notice",
    eyebrow: "Your information",
    intro:
      "This notice explains what the Novalestic website remembers about your visit and what happens to anything you send us. It describes the site exactly as it works today.",
    sections: [
      {
        title: "What this website remembers",
        paragraphs: [
          "We keep a private, random visitor ID in your browser. It is not your name and is not linked to any social media account. It exists so your shopping bag and the pieces you save come back the next time you open the site on that device.",
        ],
        bullets: [
          "Your shopping bag is stored in your browser.",
          "Pieces you save with the heart button are stored against your visitor ID.",
          "Pieces you view, save, add to your bag, or ask about on WhatsApp are recorded against that ID so the shop can see which pieces people are interested in.",
          "If you give us your name and phone number to save your details, they are stored against that visitor ID.",
        ],
      },
      {
        title: "What we do with it",
        paragraphs: [
          "This information is used inside Novalestic only, to run the shop and answer enquiries. It is not sold and not shared with advertisers. We never ask for payment card details on this website, and no card payment is taken here.",
          "If you contact us on WhatsApp or email, please avoid sending sensitive information such as card or bank account details in that message.",
        ],
      },
      {
        title: "WhatsApp and email",
        paragraphs: [
          "When you tap an enquiry link, the website opens WhatsApp or your email application. Anything you send there is handled by that service and by the Novalestic account you contact, under their own terms. A WhatsApp message is an enquiry, not an online order.",
        ],
      },
      {
        title: "Your choices",
        paragraphs: [
          "You can clear your bag and saved pieces at any time from the site, or by clearing your browser storage. To ask us to remove the interest history linked to your visitor ID, or for any other privacy question, message us on WhatsApp or email using the details on the contact page and we will handle it.",
        ],
      },
    ],
  },
  shipping: {
    title: "Shipping & Delivery",
    eyebrow: "Delivery arrangements",
    intro:
      "Novalestic delivers across Pakistan. Delivery is arranged for each order individually rather than calculated automatically at checkout.",
    sections: [
      {
        title: "Delivery across Pakistan",
        paragraphs: [
          "We deliver anywhere in Pakistan. Delivery takes 4–5 working days.",
          "Delivery charges are Rs. 250 for cash on delivery, or Rs. 100 if you pay in advance by bank or mobile transfer. Cash on delivery is available. Please treat the price shown on a piece as the item price on its own — the delivery charge is added to it.",
          "The expected dispatch and arrival time, and any tracking details, are confirmed for your specific order on WhatsApp before it is accepted.",
        ],
      },
      {
        title: "Collecting in person",
        paragraphs: [
          "You can collect from the shop at the address shown on the contact page. Please message us first so we can confirm the piece is available and ready for you.",
        ],
      },
      {
        title: "Outside Pakistan",
        paragraphs: [
          "This website does not currently promise international delivery. If you are outside Pakistan, message us and we will tell you honestly whether we can reach your location and what the charges and customs arrangements would be before you commit to anything.",
        ],
      },
    ],
  },
  returns: {
    title: "Returns & Exchanges",
    eyebrow: "Within 7 days of delivery",
    intro:
      "Returns and exchanges are accepted within 7 days of delivery, on the terms below. Tell us before that window closes and we will guide you through it.",
    sections: [
      {
        title: "What we accept",
        bullets: [
          "The piece must be unworn, undamaged and in its original condition and packaging.",
          "Return shipping to the shop is arranged and paid by the customer, unless the piece arrived damaged or not as described.",
          "Once the piece reaches us and has been checked, we refund to the same bank or mobile account you paid from, or exchange it for another piece of equal value. If you paid cash on delivery, the refund is sent to the bank or mobile account you nominate.",
        ],
      },
      {
        title: "How to return a piece",
        paragraphs: [
          "Send returns to: Novalestic Jewellers, Barrier 2, Wah Cantt, Taxila, Pakistan.",
        ],
        bullets: [
          "Message us on WhatsApp first, within 7 days of delivery, and tell us what you would like to return or exchange.",
          "Send the unworn piece back in its original packaging to the address above.",
          "Once it reaches us and has been checked, we send your refund or your exchange piece.",
        ],
      },
      {
        title: "What we cannot accept",
        paragraphs: [
          "Pieces that have been resized or engraved for you, or that show wear, damage or tampering, cannot be returned unless they are faulty.",
        ],
      },
      {
        title: "Your applicable rights",
        paragraphs: [
          "Nothing on this page is intended to limit consumer rights that cannot lawfully be excluded. If anything here is unclear for your situation, ask us before you order.",
        ],
      },
    ],
  },
  terms: {
    title: "Website & Enquiry Terms",
    eyebrow: "How this store works",
    intro:
      "The Novalestic website is a catalogue and enquiry service. It shows you pieces and prices, and connects you to our team; it does not take payment or confirm an order on its own.",
    sections: [
      {
        title: "Enquiries are not orders",
        paragraphs: [
          "Adding a piece to your bag saves a selection in your browser. Sending an enquiry opens WhatsApp with a message for the team. Neither action creates a confirmed order or takes payment.",
          "An order is treated as accepted only after the team confirms the piece, the final price, and the delivery or collection arrangement with you.",
        ],
      },
      {
        title: "Payment",
        paragraphs: [
          "We accept bank or mobile transfer, and cash on delivery where the courier supports your area. This website never collects card details and no card checkout is offered. Please do not send card or account details through the website or an unverified message.",
        ],
      },
      {
        title: "Pieces and prices",
        paragraphs: [
          "The price shown is the listed PKR price for that piece and is confirmed by the team before an order is accepted. Every piece listed shows its price in PKR. Photos and descriptions describe the actual piece listed; if you would like metal purity or a stone detail confirmed in writing, ask us and we will.",
        ],
      },
      {
        title: "Finished pieces only",
        paragraphs: [
          "Novalestic sells finished pieces. We do not currently take bespoke commissions or made-to-order work, so please choose from what is listed and ask us about anything you would like to see more of.",
        ],
      },
    ],
  },
};

interface PolicyViewProps {
  kind: PolicyKind;
}

export const PolicyView: React.FC<PolicyViewProps> = ({ kind }) => {
  const { navigateTo } = useShop();
  const policy = policies[kind];

  return (
    <main className="min-h-screen bg-background pb-24 pt-32">
      <div className="shell max-w-4xl">
        <nav
          aria-label="Breadcrumb"
          className="mb-10 flex items-center gap-2 text-xs text-muted-foreground"
        >
          <button
            type="button"
            onClick={() => navigateTo("home")}
            className="flex items-center gap-1 rounded-sm transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </button>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-foreground">
            {policy.title}
          </span>
        </nav>

        <header className="mb-12 max-w-3xl">
          <p className="eyebrow mb-4">{policy.eyebrow}</p>
          <h1 className="font-serif-luxury text-4xl tracking-tight text-foreground sm:text-6xl">
            {policy.title}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {policy.intro}
          </p>
          <p className="mt-4 text-xs text-muted-foreground">Last reviewed: 2 November 2026</p>
        </header>

        <div className="space-y-10">
          {policy.sections.map((section) => (
            <section
              key={section.title}
              aria-labelledby={`policy-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
            >
              <h2
                id={`policy-${section.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="font-serif-luxury text-2xl text-foreground sm:text-3xl"
              >
                {section.title}
              </h2>
              <div className="mt-4 space-y-4 text-sm leading-7 text-muted-foreground sm:text-base">
                {(section.paragraphs ?? []).map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {section.bullets && (
                  <ul className="list-disc space-y-2 pl-6">
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="font-serif-luxury text-2xl text-foreground">
            Have a question before you order?
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Contact the team to confirm the terms that apply to your piece before making a payment.
          </p>
          <button
            type="button"
            onClick={() => navigateTo("contact")}
            className="mt-5 rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            Contact Novalestic
          </button>
        </div>
      </div>
    </main>
  );
};
