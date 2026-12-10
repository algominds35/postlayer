import { SeoLandingPage } from "@/components/seo/seo-landing";
import { getLandingBySlug } from "@/config/seo-landings";
import { createMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";

const landing = getLandingBySlug("alternatives-social-media-publishing-apis");

if (!landing) {
  throw new Error(
    "Missing SEO landing config: alternatives-social-media-publishing-apis",
  );
}

export const metadata = createMetadata({
  title: landing.title,
  description: landing.description,
  path: landing.path,
});

export default function Page() {
  if (!landing) notFound();
  return <SeoLandingPage landing={landing} />;
}
