/** Ilustración lineal de móvil (estilo Idealista) con colores ASOLEG. */
export function LawyerOnboardingIllustration() {
  return (
    <div
      className="mx-auto flex w-full max-w-68 items-center justify-center sm:max-w-76 lg:mx-0 lg:max-w-none"
      aria-hidden
    >
      <svg
        viewBox="0 0 280 420"
        className="h-auto w-full max-w-60 rotate-[-8deg] sm:max-w-68 lg:max-w-72"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect
          x="40"
          y="20"
          width="200"
          height="380"
          rx="28"
          stroke="#0d1c32"
          strokeWidth="3"
          fill="#ffffff"
        />
        <rect x="110" y="36" width="60" height="6" rx="3" fill="#c5c6cd" />
        <rect
          x="52"
          y="58"
          width="176"
          height="36"
          rx="6"
          fill="#0d1c32"
        />
        <rect x="62" y="70" width="80" height="8" rx="2" fill="#ffffff" />
        <rect x="62" y="82" width="50" height="5" rx="2" fill="#b9c7e4" />

        <rect
          x="52"
          y="108"
          width="176"
          height="72"
          rx="8"
          fill="#f2f4f6"
          stroke="#c5c6cd"
          strokeWidth="1.5"
        />
        <rect x="62" y="118" width="60" height="50" rx="4" fill="#d6e3ff" />
        <rect x="130" y="118" width="88" height="8" rx="2" fill="#0d1c32" />
        <rect x="130" y="132" width="70" height="6" rx="2" fill="#75777e" />
        <rect x="130" y="146" width="50" height="6" rx="2" fill="#775a19" />
        <rect x="130" y="162" width="40" height="5" rx="2" fill="#c5c6cd" />

        <rect
          x="62"
          y="196"
          width="120"
          height="36"
          rx="10"
          fill="#ffdea5"
        />
        <rect x="72" y="208" width="90" height="6" rx="2" fill="#785a1a" />
        <rect x="72" y="218" width="60" height="5" rx="2" fill="#9a7a3a" />

        <rect
          x="108"
          y="244"
          width="110"
          height="36"
          rx="10"
          fill="#eceef0"
        />
        <rect x="118" y="256" width="80" height="6" rx="2" fill="#44474d" />
        <rect x="118" y="266" width="55" height="5" rx="2" fill="#75777e" />

        <rect
          x="62"
          y="292"
          width="130"
          height="36"
          rx="10"
          fill="#ffdea5"
        />
        <rect x="72" y="304" width="100" height="6" rx="2" fill="#785a1a" />
        <rect x="72" y="314" width="70" height="5" rx="2" fill="#9a7a3a" />

        <circle cx="140" cy="370" r="18" stroke="#0d1c32" strokeWidth="2" fill="#f7f9fb" />
        <path
          d="M132 370 L138 376 L150 364"
          stroke="#775a19"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
