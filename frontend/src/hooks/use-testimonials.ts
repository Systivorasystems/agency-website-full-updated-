import { useQuery } from "@tanstack/react-query";
import { testimonialsQuery, type Testimonial } from "@/lib/content";

/** Only testimonials approved in the admin panel. Empty until the owner approves some. */
export function useTestimonials(): Testimonial[] {
  return useQuery(testimonialsQuery).data ?? [];
}
