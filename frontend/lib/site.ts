// Kontak & tautan toko, dipakai di navbar, footer, dan halaman produk.
export const WHATSAPP_NUMBER = "62817737961";

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/shintadewi_batik/" },
  { label: "WhatsApp", href: `https://wa.me/${WHATSAPP_NUMBER}` },
  { label: "TikTok", href: "https://www.tiktok.com/@shintadewibatik" },
  { label: "Shopee", href: "https://shopee.co.id/shintadewi_boutique" },
] as const;

export const SHOPEE_URL = "https://shopee.co.id/shintadewi_boutique";

export function whatsappLink(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Collection", href: "/products" },
  { label: "Testimonials", href: "/#testimoni" },
  { label: "Contact", href: "#contact" },
] as const;
