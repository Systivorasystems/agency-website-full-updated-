import type { ComponentType } from "react";
import {
  Code2,
  ShoppingCart,
  Wrench,
  LayoutTemplate,
  PenTool,
  Clapperboard,
  Search,
  MonitorSmartphone,
  Zap,
  Headphones,
  Users,
  BadgeDollarSign,
  Handshake,
  Palette,
  Rocket,
  ClipboardList,
  ShieldCheck,
  Smartphone,
  Cloud,
  Database,
  Megaphone,
  Bot,
} from "lucide-react";
import { FaInstagram, FaLinkedinIn, FaWhatsapp } from "react-icons/fa";
import { SiFacebook, SiGithub, SiWordpress } from "react-icons/si";
import { img } from "@/lib/images";
import type { Tone } from "@/components/site/motion";

type Icon = ComponentType<{ className?: string }>;

export type ContactSettings = {
  phone: string;
  /** International format without "+" or spaces, used for wa.me chat links. */
  whatsapp: string;
  email: string;
  reach: string;
  reachNote: string;
  businessHours: string;
};
export type SocialSettings = {
  linkedin: string;
  github: string;
  instagram: string;
  facebook: string;
};
export type SeoSettings = { title: string; description: string };
export type HomeSettings = { tagline: string; intro: string };

export const brand = { name: "Systivora", suffix: "Systems", tagline: "Innovative Tech Solutions" };

/** Built-in contact details; admin → Settings overrides them. */
export const defaultContact: ContactSettings = {
  phone: "+92 317 0939872",
  whatsapp: "923170939872",
  email: "systivorasystems@gmail.com",
  /** We are a remote-first agency with no walk-in office; clients are served worldwide. */
  reach: "Worldwide · Remote Agency",
  reachNote: "Serving clients across every time zone",
  businessHours: "Mon – Sat, 9:00 AM – 6:00 PM",
};
export const defaultSocial: SocialSettings = {
  linkedin: "https://www.linkedin.com/company/systivora-systems/",
  github: "https://github.com/Systivorasystems",
  instagram: "https://www.instagram.com/systivora_systems?psln=Z3J2NXFwaWl1cXBk",
  facebook: "https://www.facebook.com/share/1GnoSk1LUK/",
};
/** Google title/description for the home page and the site-wide default (admin → Settings overrides them). */
export const defaultSeo: SeoSettings = {
  title: "Systivora Systems | Web Development, Design & SEO",
  description:
    "Web, mobile app and software development, e-commerce, design, SEO and support services for growing businesses.",
};

/** Home page top section wording (admin → Settings overrides it). */
export const defaultHome: HomeSettings = {
  tagline: "Innovative Tech Solutions",
  intro:
    "We design and build websites, online stores and custom software for growing businesses worldwide — from the first idea to launch and ongoing support.",
};

export type Company = typeof brand & ContactSettings;
export type SocialLink = { label: string; icon: Icon; href: string; tone: Tone };

export const whatsappLink = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`;
export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

/** Only https links are shown, so a mistyped address in Settings never becomes a broken or unsafe button. */
const httpsOnly = (u: string) => {
  try {
    return new URL(u).protocol === "https:";
  } catch {
    return false;
  }
};

/** Official social profiles — footer, contact page and founder cards all read this list. */
export function buildSocialLinks(social: SocialSettings, whatsapp: string): SocialLink[] {
  return [
    { label: "LinkedIn", icon: FaLinkedinIn, href: social.linkedin, tone: "blue" as Tone },
    { label: "GitHub", icon: SiGithub, href: social.github, tone: "violet" as Tone },
    { label: "Instagram", icon: FaInstagram, href: social.instagram, tone: "magenta" as Tone },
    { label: "Facebook", icon: SiFacebook, href: social.facebook, tone: "sky" as Tone },
    {
      label: "WhatsApp",
      icon: FaWhatsapp,
      href: whatsapp ? whatsappLink(whatsapp) : "",
      tone: "emerald" as Tone,
    },
  ].filter((l) => httpsOnly(l.href));
}

/** Static defaults (used in tests and as a fallback); pages read live values through useSite(). */
export const company: Company = { ...brand, ...defaultContact };
export const whatsappHref = whatsappLink(company.whatsapp);
export const socialLinks = buildSocialLinks(defaultSocial, company.whatsapp);

import type { ServiceGroup, ServiceRecord } from "@backend/service-types";
export type { ServiceGroup, ServiceRecord };

export type Service = {
  slug: string;
  title: string;
  short: string;
  icon: Icon;
  iconName: string;
  /** Colour of the service's icon tile and hover glow. */
  tone: Tone;
  group: ServiceGroup;
  /** Detail page copy. */
  intro: string;
  forWho: string[];
  deliverables: string[];
  included: string[];
  notIncluded: string[];
  /** Tool names as listed in src/lib/tech.ts where possible. */
  tools: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  showOnHome: boolean;
};

/** Icons the admin panel can pick for a service. */
export const serviceIcons: Record<string, Icon> = {
  code: Code2,
  "shopping-cart": ShoppingCart,
  "monitor-smartphone": MonitorSmartphone,
  wrench: Wrench,
  "layout-template": LayoutTemplate,
  "pen-tool": PenTool,
  clapperboard: Clapperboard,
  wordpress: SiWordpress,
  search: Search,
  smartphone: Smartphone,
  cloud: Cloud,
  database: Database,
  megaphone: Megaphone,
  bot: Bot,
  shield: ShieldCheck,
  palette: Palette,
  rocket: Rocket,
};
const SERVICE_TONES: Tone[] = [
  "violet",
  "blue",
  "sky",
  "cyan",
  "emerald",
  "amber",
  "orange",
  "rose",
  "magenta",
];
export const SERVICE_GROUPS: ServiceGroup[] = ["development", "design", "growth"];

export function toService(r: ServiceRecord): Service {
  return {
    slug: r.slug,
    title: r.title,
    short: r.short,
    icon: serviceIcons[r.icon] ?? Code2,
    iconName: r.icon,
    tone: SERVICE_TONES.includes(r.tone as Tone) ? (r.tone as Tone) : "violet",
    group: SERVICE_GROUPS.includes(r.service_group) ? r.service_group : "development",
    intro: r.intro,
    forWho: r.for_who,
    deliverables: r.deliverables,
    included: r.included,
    notIncluded: r.not_included,
    tools: r.tools,
    seoTitle: r.seo_title || null,
    seoDescription: r.seo_description || null,
    showOnHome: r.show_on_home ?? true,
  };
}

/** Built-in service copy: seeds the database and is shown if saved services cannot load. */
export const defaultServiceRecords: ServiceRecord[] = [
  {
    slug: "web-development",
    title: "Web Development",
    short: "Fast, secure and scalable websites built with modern technologies.",
    icon: "code",
    tone: "violet",
    service_group: "development",
    intro:
      "Custom websites and web applications built with modern frameworks, designed to load fast, rank well and be easy for your team to update.",
    for_who: [
      "Businesses that need a professional website or a new version of an old one",
      "Start-ups launching a web app or customer portal",
      "Teams that need a dashboard or internal tool in the browser",
    ],
    deliverables: [
      "Responsive website or web app",
      "Content management or admin area where needed",
      "Basic on-page SEO and analytics setup",
      "Deployment to your hosting and a handover walkthrough",
    ],
    included: [
      "Discovery call and written scope",
      "Design based on your brand",
      "Two rounds of revisions per stage",
      "30 days of post-launch bug fixes",
    ],
    not_included: [
      "Domain and hosting fees",
      "Copywriting and photography unless agreed",
      "Paid plugins or third-party subscriptions",
    ],
    tools: ["React", "Next.js", "TypeScript", "Node.js", "Tailwind CSS", "PostgreSQL"],
  },
  {
    slug: "e-commerce",
    title: "E-Commerce Solutions",
    short: "Powerful online stores that drive sales and growth.",
    icon: "shopping-cart",
    tone: "sky",
    service_group: "development",
    intro:
      "Online stores that make it simple to browse, pay and come back, with the product, order and stock tools you need to run the shop day to day.",
    for_who: [
      "Retailers moving their shop online",
      "Brands selling handmade or niche products",
      "Stores that have outgrown their current platform",
    ],
    deliverables: [
      "Store front with product, cart and checkout pages",
      "Payment gateway and shipping setup",
      "Order and inventory management",
      "Training for your team",
    ],
    included: [
      "Product catalogue setup (initial batch agreed in scope)",
      "Mobile-first checkout",
      "Two rounds of revisions per stage",
      "30 days of post-launch bug fixes",
    ],
    not_included: [
      "Payment gateway and platform fees",
      "Product photography",
      "Ongoing product uploads unless on a maintenance plan",
    ],
    tools: ["WooCommerce", "Shopify", "React", "Next.js", "Stripe"],
  },
  {
    slug: "software-development",
    title: "Software Development",
    short: "Custom software tailored to automate and scale your operations.",
    icon: "monitor-smartphone",
    tone: "orange",
    service_group: "development",
    intro:
      "Custom business software that replaces spreadsheets and manual steps — from booking and inventory systems to full management platforms.",
    for_who: [
      "Businesses running key processes on spreadsheets",
      "Organisations that need several tools to work together",
      "Teams that need role-based access and reporting",
    ],
    deliverables: [
      "Requirements document and system plan",
      "Web-based application with user roles",
      "Reports and data export",
      "Documentation and handover",
    ],
    included: [
      "Milestone-based delivery with demos",
      "Testing before each release",
      "Two rounds of revisions per milestone",
      "30 days of post-launch bug fixes",
    ],
    not_included: [
      "Server and licence costs",
      "Data entry or migration beyond what is agreed",
      "Hardware",
    ],
    tools: ["React", "Node.js", "Laravel", "MySQL", "PostgreSQL", "Docker"],
  },
  {
    slug: "app-development",
    title: "App Development",
    short: "Mobile apps designed for iOS and Android.",
    icon: "smartphone",
    tone: "blue",
    service_group: "development",
    intro:
      "Mobile apps for iOS and Android, built around your users and business workflows with a clear plan for testing and release.",
    for_who: [
      "Businesses that need a mobile app for customers or staff",
      "Start-ups validating a mobile product idea",
      "Teams that want one app for both iOS and Android",
    ],
    deliverables: [
      "App scope, user flows and screen designs",
      "iOS and Android app implementation",
      "API integration and app testing",
      "Store submission guidance and handover",
    ],
    included: [
      "Responsive screens for agreed device sizes",
      "Testing on agreed devices and operating-system versions",
      "One handover walkthrough",
    ],
    not_included: [
      "Apple or Google developer account fees",
      "Third-party API or subscription fees",
      "Ongoing support beyond the agreed handover period",
    ],
    tools: ["React Native", "Flutter", "Expo", "TypeScript", "Firebase"],
  },
  {
    slug: "website-maintenance",
    title: "Website Maintenance",
    short: "Keep your website updated, secure and performing at its best.",
    icon: "wrench",
    tone: "cyan",
    service_group: "development",
    intro:
      "Ongoing care for your website: updates, backups, security checks and small content changes, so it keeps working while you run your business.",
    for_who: [
      "Businesses without an in-house developer",
      "WordPress and WooCommerce site owners",
      "Anyone whose website was built by someone who is no longer available",
    ],
    deliverables: [
      "Regular software and plugin updates",
      "Backup checks",
      "Uptime and security monitoring",
      "A monthly summary of work done",
    ],
    included: [
      "Small content and image changes (hours agreed per plan)",
      "Fixing issues caused by updates",
      "Basic speed checks",
    ],
    not_included: [
      "Redesigns or new features (quoted separately)",
      "Hosting fees",
      "Recovery from issues caused by third-party changes outside the plan",
    ],
    tools: ["WordPress", "Cloudflare", "Git"],
  },
  {
    slug: "ui-ux-design",
    title: "UI/UX Design",
    short: "Intuitive and engaging designs that enhance user experience.",
    icon: "layout-template",
    tone: "amber",
    service_group: "design",
    intro:
      "User-centred design for websites and apps — from research and wireframes to polished, developer-ready screens.",
    for_who: [
      "Start-ups planning a new product",
      "Businesses whose website or app is hard to use",
      "Development teams that need a designer",
    ],
    deliverables: [
      "User flows and wireframes",
      "High-fidelity screens for mobile and desktop",
      "Clickable prototype",
      "Design files and a simple style guide",
    ],
    included: ["Kick-off workshop", "Two rounds of revisions per stage", "Developer handover"],
    not_included: [
      "Development (available as a separate service)",
      "Large-scale user research studies",
      "Stock image or font licences",
    ],
    tools: ["Figma", "Adobe XD", "Adobe Illustrator"],
  },
  {
    slug: "graphic-design",
    title: "Graphic Design",
    short: "Creative visuals that communicate your brand effectively.",
    icon: "pen-tool",
    tone: "magenta",
    service_group: "design",
    intro:
      "Logos, brand kits, social media graphics and print designs that give your business a consistent, recognisable look.",
    for_who: [
      "New businesses that need a brand identity",
      "Brands refreshing their look",
      "Teams that need regular social media graphics",
    ],
    deliverables: [
      "Logo and brand colours",
      "Social media templates",
      "Print-ready files (flyers, cards, banners)",
      "Source files",
    ],
    included: [
      "Initial concepts based on a short brief",
      "Two rounds of revisions",
      "Files in common formats",
    ],
    not_included: ["Printing costs", "Stock image or font licences", "Unlimited revisions"],
    tools: ["Adobe Photoshop", "Adobe Illustrator", "Canva", "Figma"],
  },
  {
    slug: "video-editing",
    title: "Video Editing",
    short: "Professional video editing to tell your story impactfully.",
    icon: "clapperboard",
    tone: "rose",
    service_group: "design",
    intro:
      "Editing for promotional videos, reels and product clips — cutting, colour, captions, music and motion graphics.",
    for_who: [
      "Brands posting regularly on social media",
      "Businesses creating product or explainer videos",
      "Creators who want to save editing time",
    ],
    deliverables: [
      "Edited video in the formats you need",
      "Captions and basic motion graphics",
      "Versions for different platforms",
    ],
    included: [
      "One round of revisions per video (more by agreement)",
      "Royalty-free music from licensed libraries",
    ],
    not_included: ["Filming", "Paid music or stock footage licences", "Voice-over artists"],
    tools: ["Adobe Premiere Pro", "After Effects", "CapCut"],
  },
  {
    slug: "wordpress-development",
    title: "WordPress Development",
    short: "Custom WordPress websites that are easy to manage.",
    icon: "wordpress",
    tone: "blue",
    service_group: "growth",
    intro:
      "WordPress websites you can update yourself — business sites, blogs and WooCommerce stores built on reliable themes and plugins.",
    for_who: [
      "Businesses that want to edit their own content",
      "Clinics, gyms, restaurants and service businesses",
      "Owners of older WordPress sites that need a rebuild",
    ],
    deliverables: [
      "WordPress site with your pages",
      "Contact forms and WhatsApp integration",
      "Basic SEO plugin setup",
      "Training on updating content",
    ],
    included: [
      "Theme setup or custom design",
      "Two rounds of revisions",
      "30 days of post-launch bug fixes",
    ],
    not_included: [
      "Hosting and domain",
      "Premium theme or plugin licences",
      "Content writing unless agreed",
    ],
    tools: ["WordPress", "Elementor", "WooCommerce", "PHP"],
  },
  {
    slug: "seo-optimization",
    title: "SEO Optimization",
    short: "Improve your search rankings and drive organic traffic.",
    icon: "search",
    tone: "emerald",
    service_group: "growth",
    intro:
      "Technical and on-page SEO that helps search engines understand your website and helps the right customers find you.",
    for_who: [
      "Businesses that get little traffic from Google",
      "New websites that need a solid SEO foundation",
      "Local businesses that want to appear in local search",
    ],
    deliverables: [
      "SEO audit with a prioritised fix list",
      "On-page improvements (titles, descriptions, headings, internal links)",
      "Sitemap, indexing and speed fixes",
      "Monthly progress report on retainer plans",
    ],
    included: ["Keyword research for your main services", "Google Search Console setup"],
    not_included: [
      "Guaranteed rankings (no honest agency can promise them)",
      "Paid advertising budgets",
      "Large volumes of new content unless agreed",
    ],
    tools: ["Google Search Console", "Google Analytics", "Semrush"],
  },
];

/** Keeps the built-in catalogue available while applying saved service overrides and additions. */
export function mergeServiceRecords(saved: ServiceRecord[]): ServiceRecord[] {
  const savedBySlug = new Map(saved.map((service) => [service.slug, service]));
  const builtInSlugs = new Set(defaultServiceRecords.map((service) => service.slug));
  return [
    ...defaultServiceRecords.map((service) => savedBySlug.get(service.slug) ?? service),
    ...saved.filter((service) => !builtInSlugs.has(service.slug)),
  ];
}

/** How a quote is prepared — shown on service pages. */
export const quoteSteps = [
  "You tell us what you need using the enquiry form, WhatsApp or email.",
  "We reply with questions or book a short call to understand your goals.",
  "We send a written proposal with scope, timeline and a fixed price or estimate.",
  "Work starts once you approve the proposal.",
];

/** Fallback list used until saved services load (and in tests). */
export const services: Service[] = defaultServiceRecords.map(toService);

export const serviceGroups = [
  {
    id: "development" as const,
    number: "01",
    title: "Development",
    headline: "Build Smart, Scale Faster",
    cta: "Explore Development",
    text: "Robust and scalable solutions built with the latest technologies to power your business.",
    image: img.homeLaptopPlatform,
  },
  {
    id: "design" as const,
    number: "02",
    title: "Design & Creative",
    headline: "Design That Inspires",
    cta: "Explore Design",
    text: "Visually stunning designs that make your brand stand out and connect with your audience.",
    image: img.servicesDesign,
  },
  {
    id: "growth" as const,
    number: "03",
    title: "Growth & Support",
    headline: "Grow Faster, Together",
    cta: "Explore Growth",
    text: "Grow your online presence and keep everything running smoothly with our expert support.",
    image: img.servicesGrowth,
  },
];

export const processSteps: { title: string; text: string; icon: Icon; tone: Tone }[] = [
  {
    title: "Discover",
    text: "We learn about your business, goals and requirements.",
    icon: Search,
    tone: "sky",
  },
  {
    title: "Plan",
    text: "We agree the scope, timeline and price in writing.",
    icon: ClipboardList,
    tone: "amber",
  },
  {
    title: "Design",
    text: "We design the look and user experience with you.",
    icon: Palette,
    tone: "magenta",
  },
  {
    title: "Build",
    text: "We develop the solution and share progress regularly.",
    icon: Code2,
    tone: "blue",
  },
  {
    title: "Test",
    text: "We test on phones, tablets and desktops before launch.",
    icon: ShieldCheck,
    tone: "emerald",
  },
  {
    title: "Launch & Support",
    text: "We launch your project and stay on hand for support.",
    icon: Rocket,
    tone: "rose",
  },
];

export const popularTags = [
  "React",
  "Next.js",
  "UI/UX",
  "SEO",
  "WordPress",
  "JavaScript",
  "Business",
  "Tips",
];

export const whyUs: { title: string; text: string; icon: Icon; tone: Tone }[] = [
  {
    title: "Modern & Scalable Solutions",
    text: "Built with current, well-supported technologies.",
    icon: Zap,
    tone: "sky",
  },
  {
    title: "Responsive Support",
    text: "Clear communication on email and WhatsApp, before and after launch.",
    icon: Headphones,
    tone: "violet",
  },
  {
    title: "Hands-On Founders",
    text: "You work directly with the people building your project.",
    icon: Users,
    tone: "magenta",
  },
  {
    title: "Transparent Pricing",
    text: "A written proposal with scope and price before work starts.",
    icon: BadgeDollarSign,
    tone: "emerald",
  },
  {
    title: "Agreed Timelines",
    text: "Milestones set together and progress shared along the way.",
    icon: Handshake,
    tone: "amber",
  },
];
