import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/** Latest X (formerly Twitter) logo — the stylized X mark, not the old bird. */
export function XLogoIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

export function FacebookIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M24 12.073C24 5.446 18.627.073 12 .073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
    </svg>
  );
}

export function InstagramIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function LinkedInIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
    </svg>
  );
}

/** Multicolor Google "G" mark for the OAuth buttons. */
export function GoogleIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path
        fill="#4285F4"
        d="M23.49 12.275c0-.852-.076-1.67-.218-2.457H12v4.65h6.44a5.51 5.51 0 0 1-2.39 3.615v3.006h3.87c2.265-2.086 3.57-5.158 3.57-8.814Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.956-1.074 7.94-2.91l-3.87-3.006c-1.075.72-2.45 1.146-4.07 1.146-3.13 0-5.78-2.113-6.727-4.952H1.27v3.105A11.995 11.995 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.273 14.278A7.2 7.2 0 0 1 4.898 12c0-.79.136-1.558.375-2.278V6.617H1.27A11.994 11.994 0 0 0 0 12c0 1.936.464 3.77 1.27 5.383l4.003-3.105Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.762 0 3.343.606 4.588 1.794l3.44-3.44C17.95 1.19 15.236 0 12 0A11.995 11.995 0 0 0 1.27 6.617l4.003 3.105C6.22 6.883 8.87 4.77 12 4.77Z"
      />
    </svg>
  );
}
