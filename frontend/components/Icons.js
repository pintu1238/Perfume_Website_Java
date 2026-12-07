export function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" />
      <path d="M20 20l-3-3" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function IconUser() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" />
      <path d="M4 20c2-4 6-6 8-6s6 2 8 6" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function IconBag() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6h15l-2 9H8L6 6z" fill="none" stroke="currentColor" />
      <circle cx="9" cy="20" r="1.15" fill="currentColor" stroke="none" />
      <circle cx="18" cy="20" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function IconClose() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" />
    </svg>
  );
}

export function IconChevron({ dir = "left" }) {
  const d = dir === "right" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7";
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Badge({ name, children }) {
  return (
    <svg className="pay-icon" viewBox="0 0 38 24" width="38" height="24" role="img" aria-label={name}>
      <title>{name}</title>
      {children}
    </svg>
  );
}

export function PaymentIcon({ name }) {
  switch (name) {
    case "Amazon":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#232f3e" />
          <text x="19" y="11" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize="6.2" fontWeight="700">amazon</text>
          <path d="M8.5 15.2c5.2 3.2 15.6 3.2 21 0" fill="none" stroke="#ff9900" strokeWidth="1.2" />
          <path d="M27.2 13.6l2.6 1.5-2.8.15" fill="#ff9900" />
        </Badge>
      );
    case "American Express":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#1f72cd" />
          <text x="19" y="14.2" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize="5.4" fontWeight="700">AMERICAN EXPRESS</text>
        </Badge>
      );
    case "Apple Pay":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#000" />
          <path fill="#fff" d="M10.2 8.1c.4-.5.7-1.2.6-1.9-.6 0-1.3.4-1.7.9-.4.4-.7 1.1-.6 1.8.7.1 1.3-.3 1.7-.8zm.7.9c-.9 0-1.7.5-2.1.5s-1.1-.5-1.9-.5c-.9 0-1.8.5-2.3 1.4-1 1.7-.3 4.2.7 5.6.5.7 1.1 1.4 1.8 1.4.7 0 1-.5 1.9-.5s1.1.5 1.9.5 1.3-.7 1.8-1.4c.6-.8.8-1.5.8-1.6-.1 0-1.6-.6-1.6-2.4 0-1.5 1.2-2.2 1.3-2.3-.7-1.1-1.8-1.2-2.2-1.2z" />
          <text x="16.2" y="15.2" fill="#fff" fontFamily="Arial, sans-serif" fontSize="7.4" fontWeight="600">Pay</text>
        </Badge>
      );
    case "Diners Club":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#d9d9d9" />
          <circle cx="15" cy="12" r="7" fill="#0079be" />
          <circle cx="23" cy="12" r="7" fill="none" stroke="#0079be" strokeWidth="1.4" />
          <path d="M15 7.2v9.6M23 8.2c1.6 1 1.6 6.6 0 7.6" fill="none" stroke="#fff" strokeWidth="1" />
        </Badge>
      );
    case "Discover":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#e6e6e6" />
          <text x="4" y="14.5" fill="#231f20" fontFamily="Arial, sans-serif" fontSize="5.2" fontWeight="700">DISCOVER</text>
          <circle cx="31" cy="12" r="5.2" fill="#f76b1c" />
        </Badge>
      );
    case "Google Pay":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#e6e6e6" />
          <text x="5" y="15.4" fontFamily="Arial, sans-serif" fontSize="9" fontWeight="700">
            <tspan fill="#4285f4">G</tspan>
          </text>
          <text x="14" y="15.2" fill="#3c4043" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="500">Pay</text>
        </Badge>
      );
    case "Mastercard":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#e6e6e6" />
          <circle cx="15" cy="12" r="6.2" fill="#eb001b" />
          <circle cx="23" cy="12" r="6.2" fill="#f79e1b" />
          <path d="M19 7.4a6.2 6.2 0 0 1 0 9.2 6.2 6.2 0 0 1 0-9.2z" fill="#ff5f00" />
        </Badge>
      );
    case "PayPal":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#e6e6e6" />
          <text x="19" y="15" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="700" fontStyle="italic">
            <tspan fill="#003087">Pay</tspan>
            <tspan fill="#009cde">Pal</tspan>
          </text>
        </Badge>
      );
    case "Shop Pay":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#5a31f4" />
          <text x="19" y="15.2" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize="8" fontWeight="700">shop</text>
        </Badge>
      );
    case "Visa":
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#fff" stroke="#e6e6e6" />
          <text x="19" y="15.6" textAnchor="middle" fill="#1a1f71" fontFamily="Arial, sans-serif" fontSize="10" fontWeight="700" fontStyle="italic">VISA</text>
        </Badge>
      );
    default:
      return (
        <Badge name={name}>
          <rect width="38" height="24" rx="2" fill="#111" />
          <text x="19" y="15" textAnchor="middle" fill="#fff" fontFamily="Arial, sans-serif" fontSize="6">{name}</text>
        </Badge>
      );
  }
}
