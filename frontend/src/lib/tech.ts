import type { IconType } from "react-icons";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiPython,
  SiLaravel,
  SiWordpress,
  SiFlutter,
  SiTypescript,
  SiTailwindcss,
  SiMongodb,
  SiPostgresql,
  SiDocker,
  SiFigma,
  SiShopify,
  SiWoocommerce,
  SiPhp,
  SiGit,
  SiStripe,
  SiCloudflare,
  SiDavinciresolve,
  SiElementor,
  SiYoast,
  SiGooglesearchconsole,
  SiGoogleanalytics,
} from "react-icons/si";
import { FaAws } from "react-icons/fa";
import {
  TbBrandAdobeXd,
  TbBrandAdobePremiere,
  TbBrandAdobePhotoshop,
  TbBrandAdobeIllustrator,
  TbBrandAdobeAfterEffect,
} from "react-icons/tb";
import type { Tone } from "@/components/site/motion";

// Brand marks keep their official brand colour as data, not as theme styling.
export type Tech = { name: string; icon: IconType; color: string };

export const featuredTech: Tech[] = [
  { name: "React", icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Python", icon: SiPython, color: "#FFD43B" },
  { name: "Laravel", icon: SiLaravel, color: "#FF2D20" },
  { name: "WordPress", icon: SiWordpress, color: "#3EA5E8" },
  { name: "Flutter", icon: SiFlutter, color: "#54C5F8" },
  { name: "AWS", icon: FaAws, color: "#FF9900" },
];

export const techGroups: { title: string; text: string; items: Tech[] }[] = [
  {
    title: "Frontend",
    text: "Fast, accessible interfaces that feel great on every screen.",
    items: [
      { name: "React", icon: SiReact, color: "#61DAFB" },
      { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
    ],
  },
  {
    title: "Backend & Databases",
    text: "Secure APIs and reliable data storage that grow with you.",
    items: [
      { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
      { name: "Python", icon: SiPython, color: "#FFD43B" },
      { name: "PostgreSQL", icon: SiPostgresql, color: "#699ECA" },
      { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
    ],
  },
  {
    title: "CMS & E-Commerce",
    text: "Easy-to-manage websites and online stores.",
    items: [
      { name: "WordPress", icon: SiWordpress, color: "#3EA5E8" },
      { name: "WooCommerce", icon: SiWoocommerce, color: "#9B5C8F" },
      { name: "Shopify", icon: SiShopify, color: "#95BF47" },
      { name: "Stripe", icon: SiStripe, color: "#8C8CFF" },
    ],
  },
  {
    title: "Design & Delivery",
    text: "Design and deployment tools that keep projects moving.",
    items: [
      { name: "Figma", icon: SiFigma, color: "#F24E1E" },
      { name: "Git", icon: SiGit, color: "#F05032" },
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
      { name: "AWS", icon: FaAws, color: "#FF9900" },
    ],
  },
];

/* ---------- Master tech stack: the most in-demand tools for every service ---------- */

export type StackGroup = { service: string; tone: Tone; items: Tech[] };

export const masterStack: StackGroup[] = [
  {
    service: "Web Development",
    tone: "violet",
    items: [
      { name: "React", icon: SiReact, color: "#61DAFB" },
      { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
      { name: "TypeScript", icon: SiTypescript, color: "#3178C6" },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
    ],
  },
  {
    service: "Software Development",
    tone: "orange",
    items: [
      { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
      { name: "Python", icon: SiPython, color: "#FFD43B" },
      { name: "PostgreSQL", icon: SiPostgresql, color: "#699ECA" },
      { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
    ],
  },
  {
    service: "E-Commerce Solutions",
    tone: "sky",
    items: [
      { name: "Shopify", icon: SiShopify, color: "#95BF47" },
      { name: "WooCommerce", icon: SiWoocommerce, color: "#A46BE0" },
      { name: "Stripe", icon: SiStripe, color: "#8C8CFF" },
    ],
  },
  {
    service: "WordPress Development",
    tone: "blue",
    items: [
      { name: "WordPress", icon: SiWordpress, color: "#3EA5E8" },
      { name: "Elementor", icon: SiElementor, color: "#E5326B" },
      { name: "PHP", icon: SiPhp, color: "#8892BF" },
    ],
  },
  {
    service: "UI/UX Design",
    tone: "amber",
    items: [
      { name: "Figma", icon: SiFigma, color: "#F24E1E" },
      { name: "Adobe XD", icon: TbBrandAdobeXd, color: "#FF61F6" },
    ],
  },
  {
    service: "Graphic Design",
    tone: "magenta",
    items: [
      { name: "Photoshop", icon: TbBrandAdobePhotoshop, color: "#31A8FF" },
      { name: "Illustrator", icon: TbBrandAdobeIllustrator, color: "#FF9A00" },
    ],
  },
  {
    service: "Video Editing",
    tone: "rose",
    items: [
      { name: "Premiere Pro", icon: TbBrandAdobePremiere, color: "#9999FF" },
      { name: "After Effects", icon: TbBrandAdobeAfterEffect, color: "#B48CFF" },
      { name: "DaVinci Resolve", icon: SiDavinciresolve, color: "#FF8A3D" },
    ],
  },
  {
    service: "SEO Optimization",
    tone: "emerald",
    items: [
      { name: "Search Console", icon: SiGooglesearchconsole, color: "#4E8DF5" },
      { name: "Analytics", icon: SiGoogleanalytics, color: "#F9AB00" },
      { name: "Yoast SEO", icon: SiYoast, color: "#C3307F" },
    ],
  },
  {
    service: "Website Maintenance & Cloud",
    tone: "cyan",
    items: [
      { name: "AWS", icon: FaAws, color: "#FF9900" },
      { name: "Cloudflare", icon: SiCloudflare, color: "#F38020" },
      { name: "Docker", icon: SiDocker, color: "#2496ED" },
      { name: "Git", icon: SiGit, color: "#F05032" },
    ],
  },
];

/** Every tool once, for the scrolling logo strip. */
export const allStackTech: Tech[] = Array.from(
  new Map(masterStack.flatMap((g) => g.items).map((t) => [t.name, t])).values(),
);
