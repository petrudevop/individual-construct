import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPublicSiteContent } from "@/lib/admin-data.functions.server";

export type PublicSiteContent = {
  homepage: {
    hero_title: string;
    hero_subtitle: string;
    hero_image: string | null;
    hero_primary_button_text: string;
    hero_primary_button_link: string;
    hero_secondary_button_text: string;
    hero_secondary_button_link: string;
    intro_title: string;
    intro_text: string;
    intro_image: string | null;
    process_title: string;
    process_subtitle: string;
    final_cta_title: string;
    final_cta_text: string;
    final_cta_button_text: string;
    final_cta_button_link: string;
    about_title: string;
    about_text: string;
    about_image: string | null;
    about_stat1_label: string;
    about_stat1_value: string;
    about_stat2_label: string;
    about_stat2_value: string;
  } | null;
  services: Array<{
    id: string;
    title: string;
    short_description: string | null;
    long_description: string | null;
    featured_image: string | null;
    icon: string | null;
    sort_order: number;
  }>;
};

export function useSiteContent() {
  const fn = useServerFn(getPublicSiteContent);
  return useQuery<PublicSiteContent>({
    queryKey: ["public-site"],
    queryFn: () => fn() as Promise<PublicSiteContent>,
    staleTime: 60_000,
  });
}
