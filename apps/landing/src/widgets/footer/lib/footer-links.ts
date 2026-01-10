/**
 * Footer navigation links data
 */

import { APP_URL } from "@/shared/config";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterLinks {
  product: FooterLink[];
}

export const footerLinks: FooterLinks = {
  product: [
    { label: "Features", href: "#features" },
    { label: "Components", href: "#components" },
    { label: "Open App", href: APP_URL },
  ],
};
