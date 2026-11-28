import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLoaderData } from "@tanstack/react-router";
import { servicesQuery, siteSettingsQuery } from "@/lib/content";
import {
  brand,
  buildSocialLinks,
  defaultServiceRecords,
  telLink,
  toService,
  whatsappLink,
  type Company,
  type Service,
} from "@/lib/site-data";
import { toSiteSettings } from "@/lib/settings-schema";

/** Services from admin → Services; the root loader supplies the first copy so the page renders fully on the server. */
export function useServices(): Service[] {
  const initial = useLoaderData({ from: "__root__" }).services;
  const { data } = useQuery({ ...servicesQuery, initialData: initial });
  return useMemo(() => (data ?? defaultServiceRecords).map(toService), [data]);
}

/** Contact details, social links and Google text from admin → Settings. */
export function useSite() {
  const initial = useLoaderData({ from: "__root__" }).settings;
  const { data } = useQuery({ ...siteSettingsQuery, initialData: initial });
  return useMemo(() => {
    const settings = toSiteSettings(data);
    const company: Company = { ...brand, ...settings.contact };
    return {
      ...settings,
      company,
      whatsappHref: whatsappLink(company.whatsapp),
      telHref: telLink(company.phone),
      emailHref: `mailto:${company.email}`,
      socialLinks: buildSocialLinks(settings.social, company.whatsapp),
    };
  }, [data]);
}
