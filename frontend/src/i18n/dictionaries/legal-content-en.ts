import type { LegalDictionary } from "./types";

export const legalEn: LegalDictionary = {
  common: {
    sectionLabel: "Legal information",
    lastUpdatedLabel: "Last updated",
    tableOfContentsLabel: "Contents",
    cookiesLinkLabel: "Cookie Policy",
    odrLinkLabel: "EU online dispute resolution platform",
    disclaimer:
      "This page is a demo built for a portfolio. The full code lives in a private repository. The law firms, lawyers, addresses, phone numbers and emails you see are made up, and this document is just an example with no legal validity: please do not enter real personal data. Made by Joseph Valderrama.",
    relatedTitle: "Related documents",
  },
  relatedLinks: [
    { document: "privacy", href: "/privacidad", label: "Privacy policy" },
    { document: "terms", href: "/terminos", label: "Terms and conditions" },
    { document: "cookies", href: "/cookies", label: "Cookie policy" },
  ],
  documents: {
    privacy: {
      metaTitle: "Privacy policy",
      metaDescription:
        "How {brand} processes your personal data when using the legal search and contact platform.",
      title: "Privacy policy",
      lastUpdated: "{lastUpdatedEn}",
      showTableOfContents: true,
      intro:
        "At {brand} we respect your privacy. This policy explains what personal data we collect, why we use it, and your rights under Regulation (EU) 2016/679 (GDPR) and applicable Spanish data protection law (LOPDGDD).",
      sections: [
        {
          id: "responsable",
          title: "1. Data controller",
          paragraphs: [
            "Controller: {legalName}, tax ID {taxId}, registered address {address}, {mercantileRegistry}.",
            "Privacy and data rights contact: {privacyEmail}.",
            "Website: {website}.",
            "{brand} is not required to appoint a Data Protection Officer (DPO) under GDPR Article 37 given its current processing activities. For any privacy-related query you may contact {privacyEmail}. If we appoint a DPO in the future, we will update this policy with their name and contact details.",
          ],
        },
        {
          id: "ambito",
          title: "2. Scope",
          paragraphs: [
            "This policy applies to users who browse the public website, register as clients, request information about law firms, or register as legal professionals on {brand}.",
            "It does not govern the direct relationship between a client and a law firm once contact occurs; in that case the firm is an independent controller for data processed to provide legal services.",
          ],
        },
        {
          id: "datos",
          title: "3. Data we may process",
          paragraphs: ["Depending on how you use the service, we may process:"],
          bullets: [
            "Identification and contact data: name, surname, email, and phone.",
            "Account data: encrypted credentials, user ID, and language preferences.",
            "Usage data: searches, saved favorites, interactions with firm profiles, and technical logs (date, approximate IP, browser).",
            "Approximate geolocation, only if you enable location-based search on your device.",
            "Professional data from firms and lawyers: bar membership, specialty, firm details, verification documents, and subscription billing.",
            "Communications you send via contact, support, or verification forms.",
          ],
        },
        {
          id: "finalidades",
          title: "4. Purposes and legal bases",
          paragraphs: ["We process data only when a legal basis applies. Main purposes include:"],
          bullets: [
            "Providing the platform (account, login, favorites, search results): contract performance or pre-contractual steps (GDPR Art. 6.1.b).",
            "Managing professional onboarding, verification, and subscription plans: contract and legal obligations.",
            "Security, abuse prevention, and technical operation: legitimate interest (Art. 6.1.f).",
            "Aggregated analytics for firms on plans that include it: contract or legitimate interest, as applicable.",
            "Handling requests and data subject rights: legal obligation and legitimate interest.",
            "Marketing communications, only if you expressly opt in: consent (Art. 6.1.a).",
          ],
        },
        {
          id: "destinatarios",
          title: "5. Recipients and processors",
          paragraphs: [
            "We do not sell your personal data. We may share it with providers that deliver necessary services under confidentiality and security agreements.",
            "When a client contacts a firm through the platform, necessary data may be made available to that firm, which becomes responsible for further processing.",
            "Messages a client sends to a firm through the platform chat are stored encrypted. Until a lawyer takes the inquiry, it can be read by the firm's lawyers with that specialty and by the person in charge of the firm. Once taken, it can be read by the lawyer handling it and by the person in charge of the firm. If the inquiry is transferred or picked up by another lawyer, that lawyer sees the initial inquiry and the messages that follow.",
            "Lawyers in the same firm can message each other on the platform. Those messages are stored encrypted and are shown only to their two participants, while both remain on the team; they are not shown to the person in charge of the firm.",
            "We may also disclose data when required by law or competent authority.",
          ],
        },
        {
          id: "proveedores",
          title: "6. Providers and technologies",
          paragraphs: [
            "For transparency, these are the main technologies and providers involved in running {brand} at the current project stage:",
          ],
          bullets: [
            "Web frontend hosting: {hostingFrontend}.",
            "API and business logic: {hostingApi}.",
            "Database: {database}.",
            "Authentication and access security: {auth}.",
            "Maps and location search: {maps}.",
            "Fonts and icons: {fonts}.",
            "Platform usage analytics: {analytics}.",
            "Transactional email: {emailProvider}.",
            "Professional subscription payments: {paymentsProvider}.",
          ],
        },
        {
          id: "transferencias",
          title: "7. International transfers",
          paragraphs: [
            "We aim for providers to process data within the European Economic Area. If any provider operates outside the EEA (for example when loading Google Fonts resources), we require appropriate safeguards where legally necessary (standard contractual clauses, adequacy decisions, or other GDPR-recognized measures).",
          ],
        },
        {
          id: "conservacion",
          title: "8. Retention periods",
          paragraphs: [
            "We retain data for as long as needed for the stated purposes and according to these indicative criteria:",
          ],
          bullets: [
            "Account and profile data: while your account is active and, after closure, up to 3 additional years to handle potential civil or contractual claims.",
            "Technical and security logs (access, IP, events): 12 months unless a different legal obligation applies.",
            "Marketing communications based on consent: until you withdraw consent or unsubscribe.",
            "Billing and professional subscription data: 5 years from the last transaction, under tax and commercial law obligations.",
            "Firm verification documentation: for the contractual relationship and applicable limitation period.",
          ],
        },
        {
          id: "derechos",
          title: "9. Your rights",
          paragraphs: [
            "You may exercise rights of access, rectification, erasure, objection, restriction, and portability by emailing {privacyEmail} with proof of identity.",
            "We will respond within one month of receipt, extendable by two additional months where necessary due to complexity or number of requests, under GDPR Article 12.",
            "If you gave consent for a specific purpose, you may withdraw it at any time without affecting prior lawful processing.",
            "You may lodge a complaint with the Spanish Data Protection Agency (www.aepd.es) or your local supervisory authority.",
          ],
        },
        {
          id: "menores",
          title: "10. Minors",
          paragraphs: [
            "The platform is not directed at children under 14. Minors need parental or guardian authorization to register. If we detect unauthorized minor data, we will delete it.",
          ],
        },
        {
          id: "seguridad",
          title: "11. Security and cookies",
          paragraphs: [
            "We apply reasonable technical and organizational measures (access control, HTTPS encryption in transit, passwords stored using secure hashing, etc.). No system is 100% secure; use strong passwords and do not share credentials.",
            "For detailed information on cookies, local storage, and similar technologies, see our {{cookiesLink}}.",
          ],
        },
        {
          id: "cambios",
          title: "12. Changes",
          paragraphs: [
            "We may update this policy for legal or product changes. The current version will be published at {website} with the update date. Material changes will be communicated by reasonable means.",
          ],
        },
      ],
    },
    terms: {
      metaTitle: "Terms and conditions",
      metaDescription: "Terms of use of the {brand} platform for clients and legal professionals.",
      title: "Terms and conditions of use",
      lastUpdated: "{lastUpdatedEn}",
      showTableOfContents: true,
      intro:
        "These terms govern access to and use of the website and services offered by {brand}, in accordance with applicable Spanish law, including Law 34/2002 on Information Society Services (LSSI). By registering or using the platform, you confirm you have read and accepted them.",
      sections: [
        {
          id: "titular",
          title: "1. Service provider",
          paragraphs: [
            "Website and service provider: {legalName}, tax ID {taxId}, registered address {address}, {mercantileRegistry}.",
            "Representative: {legalRepresentative}.",
            "Contact: {supportEmail}. Website: {website}.",
            "Under the LSSI, the information above identifies the provider of the information society service.",
          ],
        },
        {
          id: "objeto",
          title: "2. Purpose and nature of the service",
          paragraphs: [
            "{brand} is a digital platform that helps users find law firms and legal professionals by specialty and location, and provides tools for firms to publish profiles and manage their presence.",
            "{{highlight}}Important: {brand} acts as a technology intermediary. We do not provide legal advice or representation. The professional relationship is between the client and the chosen firm. {brand} does not guarantee the outcome of any legal matter.",
          ],
        },
        {
          id: "registro",
          title: "3. Registration and accounts",
          paragraphs: [
            "Certain features (favorites, client area, professional panel) require an account with accurate, up-to-date information.",
            "You are responsible for keeping credentials confidential and for activity under your account.",
            "We may suspend or terminate accounts that breach these terms, provide false data, or misuse the platform.",
          ],
        },
        {
          id: "uso-permitido",
          title: "4. Permitted use",
          paragraphs: ["You agree to use the platform lawfully and in line with these terms."],
          bullets: [
            "Search for firms and contact them for legitimate purposes.",
            "Publish truthful information if you are a registered professional or firm.",
            "Comply with applicable law, professional ethics, and third-party rights.",
          ],
        },
        {
          id: "uso-prohibido",
          title: "5. Prohibited use",
          paragraphs: ["Among other restrictions, you must not:"],
          bullets: [
            "Impersonate others or register third-party data without authorization.",
            "Publish defamatory, misleading, discriminatory, or IP-infringing content.",
            "Attempt unauthorized access to systems, accounts, or other users' data.",
            "Use bots, mass scraping, or techniques that degrade the service.",
            "Use the platform for unlawful activity or unauthorized data harvesting.",
          ],
        },
        {
          id: "contenido-terceros",
          title: "6. Third-party and firm content",
          paragraphs: [
            "Profiles, text, logos, and data published by firms are the responsibility of whoever provides them. {brand} may review or remove content that violates law or these terms.",
          ],
        },
        {
          id: "verificacion",
          title: "7. Professional verification",
          paragraphs: [
            "{brand}'s verification badge only confirms that the professional or firm provided valid bar membership documentation at the time of administrative review.",
            "It does not imply ongoing supervision of professional activity, suitability for a specific case, or guaranteed results. {brand} may withdraw the badge if irregularities, expired documentation, or breaches of these terms are detected.",
          ],
        },
        {
          id: "resenas",
          title: "8. Reviews and ratings",
          paragraphs: [
            "{brand} has or may offer a system for registered users to rate law firms. Reviews must be based on real experiences, be truthful, and be respectful.",
            "We moderate ratings before or after publication and may remove offensive, false, defamatory, or rights-infringing content.",
            "Rated firms may request review of a rating and, where the platform allows, publish a public response. Publishing false or malicious reviews may result in content removal and account suspension.",
          ],
        },
        {
          id: "suscripciones",
          title: "9. Professional subscription plans",
          paragraphs: [
            "Firms may subscribe to plans with additional features (highlighting, analytics, etc.). Price, duration, and specific conditions will be shown before purchase.",
            "Unless stated otherwise in the chosen plan, recurring payments renew automatically until cancelled.",
          ],
          bullets: [
            "Cancellation: firms may cancel by giving at least 7 days' notice before the next billing period, via the professional panel or in writing to {supportEmail}.",
            "Refunds: except where attributable to {brand} or where statutory withdrawal rights apply (Spanish consumer law, TRLGDCU), no refunds will be issued for periods already started or services already provided.",
            "Price changes: {brand} will notify tariff changes at least 30 days in advance. If you do not accept the new price, you may cancel before it takes effect.",
            "Service discontinuation: if {brand} permanently discontinues a plan or the platform, we will aim to give reasonable notice and, where applicable, offer alternatives or prorated refunds under applicable law.",
            "Consumer rights: where the subscriber is a consumer, mandatory TRLGDCU protections apply.",
          ],
        },
        {
          id: "propiedad-intelectual",
          title: "10. Intellectual property",
          paragraphs: [
            "{brand}'s design, brand, software, and proprietary content are protected by IP law. Reproduction or exploitation without authorization is not allowed.",
            "Firms grant {brand} a non-exclusive license to display content they publish on the platform to provide the service.",
          ],
        },
        {
          id: "ia",
          title: "11. AI-generated or AI-assisted content",
          paragraphs: [
            "At the current stage, {brand} does not use artificial intelligence systems to automatically generate public-facing content on profiles or search results.",
            "If AI-assisted features are introduced in the future (e.g. profile summaries or search suggestions), we will update these terms in advance and clearly indicate when content has been generated or assisted by such systems.",
          ],
        },
        {
          id: "responsabilidad",
          title: "12. Limitation of liability and force majeure",
          paragraphs: [
            "The platform is provided «as is», subject to reasonable improvements. We do not guarantee uninterrupted availability or zero errors.",
            "{brand} is not liable for damages arising from the client–firm relationship, legal decisions by external professionals, or third-party content, except where mandatory law provides otherwise.",
            "{brand} is not liable for failures caused by circumstances beyond its reasonable control, including third-party infrastructure failures, cyberattacks, natural disasters, labor disputes, or government decisions (force majeure).",
            "Nothing here limits non-waivable consumer rights.",
          ],
        },
        {
          id: "enlaces",
          title: "13. External links",
          paragraphs: [
            "The platform may link to third-party sites. We do not control their content or privacy practices; access is at your own risk.",
          ],
        },
        {
          id: "modificaciones",
          title: "14. Changes",
          paragraphs: [
            "We may update these terms. The published version on the website prevails. Material changes affecting registered users will be communicated with reasonable notice.",
          ],
        },
        {
          id: "ley-aplicable",
          title: "15. Governing law, jurisdiction, and dispute resolution",
          paragraphs: [
            "These terms are governed by Spanish law. For consumers resident in the EU, mandatory rules of their country of residence apply.",
            "Unless mandatory law states otherwise, courts at the consumer's domicile or, for business users, at {legalName}'s registered address in section 1 shall have jurisdiction.",
            "Under Regulation (EU) 524/2013, if you are an EU consumer you may access the {{odrLink}}.",
          ],
        },
      ],
    },
    cookies: {
      metaTitle: "Cookie policy",
      metaDescription: "Information about cookies and similar technologies used on {brand}.",
      title: "Cookie and similar technologies policy",
      lastUpdated: "{lastUpdatedEn}",
      showTableOfContents: true,
      intro:
        "This policy explains what cookies are, what similar technologies {brand} uses, how we manage your consent, and how you can withdraw it. It complements our Privacy policy.",
      sections: [
        {
          id: "que-son",
          title: "1. What are cookies and local storage?",
          paragraphs: [
            "Cookies are small files a website stores in your browser. We also use similar technologies such as local storage and session storage to remember preferences or keep you signed in.",
            "Some are strictly necessary for the site to work; others require prior consent under European law (ePrivacy Directive, LSSI, and GDPR).",
          ],
        },
        {
          id: "categorias",
          title: "2. Categories and consent banner",
          paragraphs: [
            "On your first visit you will see a banner letting you accept all cookies, reject optional ones, or configure them by category. Until you choose, we only enable strictly necessary technologies.",
            "Current categories:",
          ],
          bullets: [
            "Necessary: user session, security, and storing your cookie choice.",
            "Functional: preferred language and favorite law firms saved in your browser.",
            "Third party (maps): OpenStreetMap tiles for search and map view.",
            "Analytics or marketing: we do not use advertising cookies or Google Analytics at the current stage.",
          ],
        },
        {
          id: "detalle",
          title: "3. Cookie and storage table",
          paragraphs: ["Details of the most relevant technologies in the current setup:"],
          table: {
            headers: ["Name", "Type", "Purpose", "Duration", "Provider"],
            rows: [
              {
                name: "asoleg_cliente_token",
                type: "Necessary",
                purpose: "Keep client session",
                duration: "Persistent until sign-out",
                provider: "{brand}",
              },
              {
                name: "asoleg_profesional_token",
                type: "Necessary",
                purpose: "Professional portal access",
                duration: "Browser session",
                provider: "{brand}",
              },
              {
                name: "asoleg_admin_token",
                type: "Necessary",
                purpose: "Admin panel access",
                duration: "Session or persistent if «Remember me» is on",
                provider: "{brand}",
              },
              {
                name: "asoleg-cookie-consent",
                type: "Necessary",
                purpose: "Store your cookie preferences",
                duration: "12 months",
                provider: "{brand}",
              },
              {
                name: "asoleg-portfolio-notice",
                type: "Necessary",
                purpose: "Remember that you have already seen the portfolio project notice",
                duration: "Persistent until cleared",
                provider: "{brand}",
              },
              {
                name: "asoleg-locale",
                type: "Functional",
                purpose: "Remember chosen language",
                duration: "12 months (only if you accept functional)",
                provider: "{brand}",
              },
              {
                name: "asoleg.bufete-favorites",
                type: "Functional",
                purpose: "Saved favorite firms list",
                duration: "Persistent until deleted (only if you accept functional)",
                provider: "{brand}",
              },
              {
                name: "OSM map tiles",
                type: "Third party",
                purpose: "Map display in search and favorites",
                duration: "Session / browser cache",
                provider: "OpenStreetMap",
              },
            ],
          },
        },
        {
          id: "tipografias",
          title: "4. Fonts and icons (no Google requests)",
          paragraphs: [
            "Inter and Newsreader fonts are served from our own domain via Next.js (no real-time downloads from Google). Material Symbols icons are self-hosted via a local package (@fontsource), so we do not send your IP to Google Fonts when loading the interface.",
          ],
        },
        {
          id: "base-legal",
          title: "5. Legal basis",
          paragraphs: [
            "Strictly necessary cookies are used on the basis of legitimate interest and the strictly necessary storage exception under Spanish LSSI Article 5.3, where applicable.",
            "Functional and third-party (map) cookies are only enabled after your prior consent through the banner or preferences panel.",
          ],
        },
        {
          id: "gestionar",
          title: "6. How to manage or withdraw consent",
          paragraphs: [
            "You may withdraw or change your consent at any time as easily as you gave it, using the «Manage my cookie preferences» link in the site footer.",
            "You can also configure your browser to block or delete cookies and site data. Blocking necessary cookies may prevent sign-in.",
            "To sign out or clear favorites, use platform options or delete site data in your browser settings.",
            "Common paths: Chrome / Edge / Opera → Settings → Privacy and security; Firefox → Settings → Privacy & Security; Safari → Preferences → Privacy.",
          ],
        },
        {
          id: "mas-info",
          title: "7. More information",
          paragraphs: [
            "Privacy or cookie questions: {privacyEmail}.",
            "See also our Privacy policy for full details on personal data processing.",
            "OpenStreetMap may process technical data under its own policy: https://wiki.openstreetmap.org/wiki/Privacy_Policy",
          ],
        },
      ],
    },
  },
};
