import type { ReactNode } from "react";
import SiteFooter from "@/components/SiteFooter";
import { breadcrumbJsonLd, jsonLdHtml } from "@/lib/site/breadcrumbs";
import {
  BUSINESS_ADDRESS,
  BUSINESS_NAME,
  BUSINESS_REGISTRATION,
  CONTACT_EMAIL,
  LEGAL_UPDATED,
} from "@/lib/legal/siteInfo";

interface LegalPageProps {
  title: string;
  // The page's own address ("/terms"), for its breadcrumb in search results.
  path?: string;
  // The date shown at the top, for a page that changed on its own.
  updated?: string;
  children: ReactNode;
}

export default function LegalPage({ title, path, updated = LEGAL_UPDATED, children }: LegalPageProps) {
  return (
    <>
      {path && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLdHtml(
              breadcrumbJsonLd([
                { name: "Saylo", path: "/" },
                { name: title, path },
              ]),
            ),
          }}
        />
      )}
      <section className="px-4 pt-16 pb-8 max-w-2xl mx-auto">
        <h1 className="text-4xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm text-muted">עודכן לאחרונה: {updated}</p>
        <div className="mt-8 space-y-8 text-foreground leading-relaxed">{children}</div>
      </section>
      <SiteFooter />
    </>
  );
}

interface LegalSectionProps {
  id?: string;
  title: string;
  children: ReactNode;
}

export function LegalSection({ id, title, children }: LegalSectionProps) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-3 text-muted">{children}</div>
    </section>
  );
}

export function LegalList({ children }: { children: ReactNode }) {
  return <ul className="list-disc list-inside space-y-1.5">{children}</ul>;
}

export function EmailLink() {
  return (
    <a href={`mailto:${CONTACT_EMAIL}`} className="text-primary hover:underline">
      {CONTACT_EMAIL}
    </a>
  );
}

// What a distance seller must disclose before the sale (Consumer Protection
// Law s.14C): name, ID/business number and address. The email is the channel
// for cancellations. The phone number is deliberately left out — it is only
// required in the accessibility statement.
export function BusinessDetails() {
  return (
    <LegalList>
      <li>שם העסק: {BUSINESS_NAME}</li>
      {BUSINESS_REGISTRATION && <li>{BUSINESS_REGISTRATION}</li>}
      {BUSINESS_ADDRESS && <li>כתובת: {BUSINESS_ADDRESS}</li>}
      <li>
        אימייל: <EmailLink />
      </li>
    </LegalList>
  );
}

// Who to contact, with nothing beyond a name and an email.
export function ContactDetails() {
  return (
    <LegalList>
      <li>שם: {BUSINESS_NAME}</li>
      <li>
        אימייל: <EmailLink />
      </li>
    </LegalList>
  );
}
