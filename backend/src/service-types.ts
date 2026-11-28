export type ServiceGroup = "development" | "design" | "growth";

/** A service as stored in the database (edited in admin → Services). */
export type ServiceRecord = {
  slug: string;
  title: string;
  short: string;
  /** Key of `serviceIcons`. */
  icon: string;
  tone: string;
  service_group: ServiceGroup;
  intro: string;
  for_who: string[];
  deliverables: string[];
  included: string[];
  not_included: string[];
  tools: string[];
  seo_title?: string | null;
  seo_description?: string | null;
  show_on_home?: boolean;
};
