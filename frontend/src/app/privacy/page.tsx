import { JsonLd } from "@/components/seo/JsonLd";
import { PrivacyPage } from "@/views/PrivacyPage";
import { pageMetadata } from "@/lib/metadata";

const title = "Privacy Policy — BestConvert";
const description = "How BestConvert handles uploaded PDFs, temporary job retention, contact form data, and Google Analytics, Clarity, and AdSense cookies.";

export const metadata = pageMetadata(title, description, "/privacy");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/privacy" />
      <PrivacyPage />
    </>
  );
}
