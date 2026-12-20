/** Tipos compartidos del sistema i18n. Cada locale implementa `Dictionary` en su propio archivo. */

export type FooterLink = { readonly label: string; readonly href: string };
export type FooterColumn = { readonly title: string; readonly links: readonly FooterLink[] };

export type LegalDocumentKey = "privacy" | "terms" | "cookies";

export type LegalTableRow = {
  readonly name: string;
  readonly type: string;
  readonly purpose: string;
  readonly duration: string;
  readonly provider: string;
};

export type LegalSection = {
  readonly id: string;
  readonly title: string;
  readonly paragraphs: readonly string[];
  readonly bullets?: readonly string[];
  readonly table?: {
    readonly headers: readonly string[];
    readonly rows: readonly LegalTableRow[];
  };
};

export type LegalDocument = {
  readonly metaTitle: string;
  readonly metaDescription: string;
  readonly title: string;
  readonly intro: string;
  readonly lastUpdated: string;
  readonly showTableOfContents?: boolean;
  readonly sections: readonly LegalSection[];
};

export type LegalDictionary = {
  readonly common: {
    readonly sectionLabel: string;
    readonly lastUpdatedLabel: string;
    readonly tableOfContentsLabel: string;
    readonly cookiesLinkLabel: string;
    readonly odrLinkLabel: string;
    readonly disclaimer: string;
    readonly relatedTitle: string;
  };
  readonly documents: Record<LegalDocumentKey, LegalDocument>;
  readonly relatedLinks: readonly {
    readonly document: LegalDocumentKey;
    readonly href: string;
    readonly label: string;
  }[];
};

export type Dictionary = {
  fieldErrors: import("@/lib/field-errors").FieldErrorMessages;
  common: Record<string, string>;
  search: Record<string, string>;
  header: Record<string, string>;
  faq: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly title: string;
    readonly intro: string;
    readonly items: readonly { readonly question: string; readonly answer: string }[];
    readonly contactTitle: string;
    readonly contactBody: string;
    readonly contactCta: string;
  };
  support: {
    readonly metaTitle: string;
    readonly metaDescription: string;
    readonly title: string;
    readonly intro: string;
    readonly emailTitle: string;
    readonly emailDescription: string;
    readonly emailCta: string;
    readonly privacyTitle: string;
    readonly privacyDescription: string;
    readonly privacyCta: string;
    readonly topicsTitle: string;
    readonly topics: readonly { readonly title: string; readonly body: string }[];
    readonly responseNote: string;
  };
  footer: {
    readonly tagline: string;
    readonly copyright: string;
    readonly siteLinks: string;
    readonly manageCookies: string;
    readonly columns: readonly FooterColumn[];
  };
  plans: {
    readonly titleBefore: string;
    readonly titleHighlight: string;
    readonly titleAfter: string;
    readonly subtitle: string;
    readonly billingLabel: string;
    readonly monthly: string;
    readonly yearly: string;
    readonly yearlyBadge: string;
    readonly betaNote: string;
    readonly perMonth: string;
    readonly free: string;
    readonly fromPrice: string;
    readonly customMonthly: string;
    readonly customAnnual: string;
    readonly billedYearly: string;
    readonly lockedBadge: string;
    readonly lockedCta: string;
    readonly comparisonAriaLabel: string;
    readonly comparisonNotIncluded: string;
    readonly comparisonChoosePlan: string;
    readonly comparisonAudienceTooltip: string;
    readonly comparisonAudienceRowLabel: string;
    readonly planBadges: {
      readonly profesional: string;
      readonly premium: string;
      readonly enterprise: string;
    };
    readonly limitsCategory: string;
    readonly limitOffices: string;
    readonly limitLawyers: string;
    readonly limitLawyersHint: string;
    readonly unlimited: string;
    readonly comparisonCategories: readonly {
      readonly name: string;
      readonly icon: string;
      readonly rows: readonly {
        readonly label: string;
        readonly hint?: string;
        readonly valueKind?: "planBadge";
        readonly basico: boolean | string;
        readonly profesional: boolean | string;
        readonly premium: boolean | string;
        readonly enterprise: boolean | string;
      }[];
    }[];
    readonly items: readonly {
      readonly id: string;
      readonly name: string;
      readonly description: string;
      readonly goal: string;
      readonly cta: string;
      readonly features: readonly string[];
    }[];
  };
  about: {
    readonly title: string;
    readonly intro: string;
    readonly searchCta: string;
    readonly missionLabel: string;
    readonly missionBody: string;
    readonly missionStats: readonly {
      readonly value: string;
      readonly label: string;
      readonly emphasis?: string;
    }[];
    readonly valuesLabel: string;
    readonly valuesTitle: string;
    readonly values: readonly { readonly title: string; readonly body: string }[];
    readonly visionLabel: string;
    readonly visionTitle: string;
    readonly visionItems: readonly { readonly body: string }[];
  };
  lawyers: {
    readonly breadcrumbArea: string;
    readonly breadcrumbCurrent: string;
    readonly navigationLabel: string;
    readonly heroTitle: string;
    readonly highlights: readonly { readonly emphasis: string; readonly rest: string }[];
    readonly plansTextBefore: string;
    readonly plansLink: string;
    readonly publishCta: string;
    readonly processLabel: string;
    readonly processTitle: string;
    readonly processSteps: readonly { readonly title: string; readonly body: string }[];
    readonly startNow: string;
    readonly verification: {
      readonly title: string;
      readonly intro: string;
      readonly benefits: readonly { readonly title: string; readonly body: string }[];
      readonly form: {
        readonly firstName: string;
        readonly firstNamePlaceholder: string;
        readonly lastName: string;
        readonly lastNamePlaceholder: string;
        readonly email: string;
        readonly emailPlaceholder: string;
        readonly barNumber: string;
        readonly barNumberPlaceholder: string;
        readonly barAssociation: string;
        readonly barAssociationPlaceholder: string;
        readonly nationalId: string;
        readonly nationalIdPlaceholder: string;
        readonly nationalIdHint: string;
        readonly specialty: string;
        readonly specialtyPlaceholder: string;
        readonly practice: string;
        readonly practicePlaceholder: string;
        readonly province: string;
        readonly provincePlaceholder: string;
        readonly city: string;
        readonly cityPlaceholder: string;
        readonly cityPlaceholderDisabled: string;
        readonly cityLoading: string;
        readonly regionRequired: string;
        readonly requiredHint: string;
        readonly submit: string;
      };
    };
  };
  auth: Record<string, string>;
  favorites: Record<string, string>;
  professional: Record<string, string>;
  chat: Record<string, string>;
  bufeteDetail: Record<string, string>;
  profile: Record<string, string>;
  admin: {
    readonly panelLabel: string;
    readonly sectionsNav: string;
    readonly searchPlaceholder: string;
    readonly searchAria: string;
    readonly searchEmpty: string;
    readonly notifications: string;
    readonly accountMenu: string;
    readonly myProfile: string;
    readonly language: string;
    readonly signOut: string;
    readonly sections: Record<
      | "dashboard"
      | "roles"
      | "planes"
      | "abogados"
      | "clientes"
      | "bufetes"
      | "cobros"
      | "reviews"
      | "configuracion",
      string
    >;
    readonly dashboard: {
      readonly title: string;
      readonly subtitle: string;
      readonly management: string;
    };
    readonly list: {
      readonly dataFrom: string;
      readonly dataSuffix: string;
      readonly refresh: string;
      readonly refreshing: string;
    };
    readonly metrics: {
      readonly title: string;
      readonly subtitle: string;
      readonly refresh: string;
      readonly loading: string;
      readonly searches: string;
      readonly noResults: string;
      readonly emptyPercent: string;
      readonly views: string;
      readonly registrations: string;
      readonly contacts: string;
      readonly chartRegistrations: string;
      readonly chartRegistrationsHint: string;
      readonly period: {
        readonly label: string;
        readonly all: string;
        readonly lastWeek: string;
        readonly yesterday: string;
        readonly today: string;
        readonly lastMonth: string;
        readonly last3Months: string;
        readonly last6Months: string;
        readonly lastYear: string;
        readonly sameMonthLastYear: string;
        readonly custom: string;
        readonly from: string;
        readonly to: string;
        readonly apply: string;
        readonly invalidRange: string;
        readonly notFiltered: string;
        readonly seriesHint: string;
        readonly grouping: {
          readonly day: string;
          readonly week: string;
          readonly month: string;
        };
      };
      readonly chartCategories: string;
      readonly chartTopProvinces: string;
      readonly chartTopFirms: string;
      readonly chartPlans: string;
      readonly chartSeriesAbogado: string;
      readonly chartSeriesCliente: string;
      readonly chartEmpty: string;
      readonly loadError: string;
      readonly connectionError: string;
    };
    readonly account: Record<string, string>;
    /** Textos comunes de tablas y acciones del panel. */
    readonly billing: Record<string, string>;
    readonly mail: Record<string, string>;
    readonly table: {
      readonly filters: string;
      readonly noOptions: string;
      readonly filterSearch: string;
      readonly filterNoResults: string;
      readonly filterLoading: string;
      readonly filterError: string;
      readonly filterRetry: string;
      readonly selectAll: string;
      readonly selectRow: string;
      readonly columns: string;
      readonly columnsReset: string;
      readonly columnsShowAll: string;
      readonly columnsLastVisible: string;
      readonly columnDrag: string;
      readonly columnResize: string;
      readonly mailEntity: string;
      readonly owner: string;
      readonly lawyers: string;
      readonly plan: string;
      readonly invitedIn: string;
      readonly rowsPerPage: string;
      readonly rangeOf: string;
      readonly totalInSource: string;
      readonly all: string;
      readonly clearFilters: string;
      readonly pagination: string;
      readonly show: string;
      readonly records: string;
      readonly prevPage: string;
      readonly nextPage: string;
      readonly goToPage: string;
      readonly empty: string;
      readonly emptyFiltered: string;
      readonly loading: string;
      readonly searchDefault: string;
      readonly actions: string;
      readonly save: string;
      readonly cancel: string;
      readonly yes: string;
      readonly no: string;
      readonly name: string;
      readonly email: string;
      readonly phone: string;
      readonly city: string;
      readonly status: string;
      readonly date: string;
      readonly verified: string;
      readonly specialty: string;
      readonly location: string;
      readonly colegiado: string;
      readonly lastName: string;
      readonly province: string;
      readonly viewEntity: string;
      readonly editEntity: string;
      readonly deleteEntity: string;
    };
    readonly common: {
      readonly missingApi: string;
      readonly connectionError: string;
      readonly unexpectedResponse: string;
      readonly nameMinLength: string;
      readonly approve: string;
      readonly reject: string;
      readonly deny: string;
    };
    readonly notificationsUi: {
      readonly updating: string;
      readonly empty: string;
      readonly markAll: string;
      readonly now: string;
      readonly minutesAgo: string;
      readonly hoursAgo: string;
      readonly yesterday: string;
      readonly daysAgo: string;
      readonly newRequest: string;
    };
    readonly config: {
      readonly groupGeneral: string;
      readonly groupAccess: string;
      readonly groupCommercial: string;
      readonly profileTitle: string;
      readonly profileDescription: string;
      readonly templatesTitle: string;
      readonly templatesDescription: string;
      readonly smtpTitle: string;
      readonly smtpDescription: string;
      readonly smtpConfiguratorTitle: string;
      readonly smtpSectionTitle: string;
      readonly smtpSecurity: string;
      readonly smtpSecurityTls: string;
      readonly smtpSecuritySsl: string;
      readonly smtpSecurityNone: string;
      readonly smtpShowPass: string;
      readonly smtpHidePass: string;
      readonly smtpTestTitle: string;
      readonly smtpTestEmail: string;
      readonly smtpTestPlaceholder: string;
      readonly smtpTestSending: string;
      readonly smtpTestSend: string;
      readonly smtpTestOk: string;
      readonly smtpTestError: string;
      readonly smtpProvidersTitle: string;
      readonly smtpProvidersHint: string;
      readonly smtpProvidersInfo: string;
      readonly smtpProvidersInfoAria: string;
      readonly smtpProviderCol: string;
      readonly rolesTitle: string;
      readonly rolesDescription: string;
      readonly planesTitle: string;
      readonly planesDescription: string;
      readonly smtpSourceDb: string;
      readonly smtpSourceEnv: string;
      readonly smtpSourceNone: string;
      readonly smtpHost: string;
      readonly smtpPort: string;
      readonly smtpUser: string;
      readonly smtpPass: string;
      readonly smtpPassKeep: string;
      readonly smtpPassPlaceholder: string;
      readonly smtpFrom: string;
      readonly smtpLoadError: string;
      readonly smtpSaveError: string;
      readonly smtpSaveOk: string;
      readonly smtpSaveData: string;
      readonly templatesUnsavedMessage: string;
      readonly smtpUnsavedTitle: string;
      readonly smtpUnsavedMessage: string;
      readonly smtpUnsavedConfirm: string;
      readonly rolesEmbeddedHint: string;
      readonly planesEmbeddedHint: string;
    };
    readonly photos: Record<string, string>;
    readonly ficha: Record<string, string>;
    readonly lists: {
      readonly abogados: {
        readonly conditions: string;
        readonly conditionsOld: string;
        readonly conditionsCurrent: string;
        readonly mailSelected: string;
        readonly empty: string;
        readonly search: string;
        readonly loadError: string;
        readonly updateError: string;
        readonly deleteError: string;
        readonly deleteConfirm: string;
        readonly viewProfile: string;
        readonly delete: string;
        readonly province: string;
        readonly practice: string;
        readonly profileTitle: string;
        readonly applicationTitle: string;
        readonly tabPending: string;
        readonly tabAll: string;
        readonly tabHistory: string;
        readonly emptyPending: string;
        readonly origin: string;
        readonly originApplication: string;
        readonly originAccount: string;
        readonly awaitingActivation: string;
        readonly approvedToast: string;
        readonly deniedToast: string;
        readonly savedToast: string;
      };
      readonly clientes: {
        readonly empty: string;
        readonly search: string;
        readonly nameInput: string;
        readonly loadError: string;
        readonly updateError: string;
        readonly deleteError: string;
        readonly deleteConfirm: string;
        readonly entity: string;
      };
      readonly bufetes: {
        readonly empty: string;
        readonly search: string;
        readonly nameInput: string;
        readonly loadError: string;
        readonly updateError: string;
        readonly deleteError: string;
        readonly deleteConfirm: string;
          readonly delete: string;
        readonly entity: string;
      };
      readonly roles: {
        readonly empty: string;
        readonly search: string;
        readonly nameInput: string;
        readonly loadError: string;
        readonly updateError: string;
        readonly deleteError: string;
        readonly deleteConfirm: string;
        readonly entity: string;
        readonly editAria: string;
        readonly deleteAria: string;
      };
      readonly planes: {
        readonly empty: string;
        readonly search: string;
        readonly nameInput: string;
        readonly priceMonth: string;
        readonly priceYear: string;
        readonly maxLawyers: string;
        readonly maxOffices: string;
        readonly unlimited: string;
        readonly limitsHint: string;
        readonly invalidValues: string;
        readonly leads: string;
        readonly loadError: string;
        readonly updateError: string;
        readonly deleteError: string;
        readonly deleteConfirm: string;
        readonly entity: string;
      };
      readonly reviews: {
        readonly empty: string;
        readonly search: string;
        readonly points: string;
        readonly comment: string;
        readonly pending: string;
        readonly approved: string;
        readonly rejected: string;
        readonly loadError: string;
        readonly moderateError: string;
      };
      readonly verificaciones: {
        readonly empty: string;
        readonly search: string;
        readonly pending: string;
        readonly approved: string;
        readonly denied: string;
        readonly loadError: string;
        readonly approveError: string;
        readonly denyError: string;
        readonly denyReasonRequired: string;
        readonly approveTitle: string;
        readonly approveMessage: string;
        readonly approveConfirm: string;
        readonly denyTitle: string;
        readonly denyBody: string;
        readonly denyReasonLabel: string;
        readonly denyReasonPlaceholder: string;
        readonly denyConfirm: string;
        readonly denyBack: string;
      };
    };
  };
  legal: LegalDictionary;
  cookieConsent: {
    readonly bannerTitle: string;
    readonly bannerDescription: string;
    readonly policyLink: string;
    readonly acceptAll: string;
    readonly rejectOptional: string;
    readonly configure: string;
    readonly panelTitle: string;
    readonly panelIntro: string;
    readonly necessaryTitle: string;
    readonly necessaryDescription: string;
    readonly functionalTitle: string;
    readonly functionalDescription: string;
    readonly thirdPartyTitle: string;
    readonly thirdPartyDescription: string;
    readonly savePreferences: string;
    readonly closePanel: string;
    readonly mapBlockedTitle: string;
    readonly mapBlockedDescription: string;
    readonly enableMaps: string;
  };
  portfolioNotice: {
    readonly title: string;
    readonly paragraphs: readonly string[];
    readonly accept: string;
    readonly close: string;
  };
};
