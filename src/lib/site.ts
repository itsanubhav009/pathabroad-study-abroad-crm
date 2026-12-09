/** Sample consultancy. Fictional contacts: India numbers are non-dialable placeholders with no tel: link. */
export const org = {
  name: "PathAbroad",
  tagline: "Study-abroad counselling",
  office: "Indiranagar, Bengaluru",
  /** India has no official drama range, so this is a clearly non-dialable placeholder and is never a tel: link. */
  phoneDisplay: "+91 00000 00000",
  email: "hello@example.com",
  hours: "Mon–Sat, 10am–7pm IST",
  counsellorsCount: 6,
} as const
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://pathabroad-study-abroad-crm.vercel.app"
export const nav = [
  { href: "/quiz", label: "Eligibility quiz" },
  { href: "/destinations", label: "Destinations" },
  { href: "/counselling", label: "Book counselling" },
] as const
