export type SiteIconName =
  | "home"
  | "about"
  | "projects"
  | "focus"
  | "services"
  | "contact"
  | "email"
  | "telegram"
  | "github"
  | "whatsapp"
  | "facebook"
  | "web"
  | "backend"
  | "automation"
  | "systems"
  | "security"
  | "problem"
  | "build"
  | "learn"
  | "arrow"
  | "menu"
  | "close";

export function SiteIcon({
  name,
  className = "size-5",
}: {
  name: SiteIconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    >
      {name === "home" && (
        <>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v11h14V9M9 20v-6h6v6" />
        </>
      )}
      {name === "about" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </>
      )}
      {name === "projects" && (
        <>
          <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" />
          <path d="M3 10h18" />
        </>
      )}
      {name === "focus" && (
        <>
          <path d="m8 8-4 4 4 4M16 8l4 4-4 4m-3-10-2 12" />
        </>
      )}
      {name === "services" && (
        <>
          <rect height="13" rx="2" width="18" x="3" y="8" />
          <path d="M9 8V5h6v3m-12 5h18m-11 0v2h4v-2" />
        </>
      )}
      {name === "contact" && (
        <>
          <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H6l-3 2v-6.5A7.5 7.5 0 1 1 20 11.5Z" />
          <path d="M8 11h.01M12 11h.01M16 11h.01" />
        </>
      )}
      {name === "email" && (
        <>
          <rect height="16" rx="2.5" width="20" x="2" y="4" />
          <path d="m3 6 9 7 9-7" />
        </>
      )}
      {name === "telegram" && (
        <>
          <path d="m21.5 3.5-6.8 17-3.8-7.4-7.4-3.8 18-5.8Z" />
          <path d="m11 13 5-5" />
        </>
      )}
      {name === "github" && (
        <>
          <path d="m8 8-4 4 4 4m8-8 4 4-4 4m-2-11-4 14" />
        </>
      )}
      {name === "whatsapp" && (
        <>
          <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L3 20l1.2-4.8a8.2 8.2 0 1 1 16-3.4Z" />
          <path d="M8.2 7.8c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.8 1.9c.1.2.1.4 0 .6l-.6.8c-.2.2-.2.4 0 .6.4.7 1.1 1.4 1.8 1.8.2.1.4.1.6-.1l.8-1c.2-.2.4-.2.7-.1l1.8.9c.3.1.4.3.4.5 0 .3-.2 1.3-.8 1.8-.5.5-1.2.8-2.1.6-1-.2-2.4-.8-3.8-2.1-1.1-1-2-2.3-2.3-3.3-.3-1 .1-1.9.8-2.7Z" />
        </>
      )}
      {name === "facebook" && (
        <path
          d="M13.4 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5h1.7V3.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.4v2.2H7.2v3.2H10V21h3.4Z"
          fill="currentColor"
          stroke="none"
        />
      )}
      {name === "web" && (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a15 15 0 0 1 0 18m0-18a15 15 0 0 0 0 18" />
        </>
      )}
      {name === "backend" && (
        <>
          <rect height="7" rx="1.5" width="18" x="3" y="3" />
          <rect height="7" rx="1.5" width="18" x="3" y="14" />
          <path d="M7 6.5h.01M7 17.5h.01m4-11h6m-6 11h6" />
        </>
      )}
      {name === "automation" && (
        <>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.5 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.5-3" />
        </>
      )}
      {name === "systems" && (
        <>
          <rect height="18" rx="2" width="16" x="4" y="3" />
          <path d="M8 7h8m-8 5h8m-8 5h8M7 7h.01M7 12h.01M7 17h.01" />
        </>
      )}
      {name === "security" && (
        <>
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
          <path d="m9 12 2 2 4-4" />
        </>
      )}
      {name === "problem" && (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5m-10.5-14v4m0 3h.01" />
        </>
      )}
      {name === "build" && (
        <>
          <path d="m14 7 3-3 4 4-3 3m-4-4 4 4M4 20l10-10m-3-3 2-2 4 4-2 2" />
          <path d="m4 20 3-1-2-2-1 3Z" />
        </>
      )}
      {name === "learn" && (
        <>
          <path d="M12 7v14m0-14C9 4 5 4 3 5v13c3-1 6-1 9 2m0-13c3-3 7-3 9-2v13c-3-1-6-1-9 2" />
        </>
      )}
      {name === "arrow" && (
        <>
          <path d="M7 17 17 7M7 7h10v10" />
        </>
      )}
      {name === "menu" && (
        <>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </>
      )}
      {name === "close" && (
        <>
          <path d="m6 6 12 12M18 6 6 18" />
        </>
      )}
    </svg>
  );
}
