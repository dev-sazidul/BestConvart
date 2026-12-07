import { JsonLd } from "@/components/seo/JsonLd";
import { TermsPage } from "@/views/TermsPage";
import { pageMetadata } from "@/lib/metadata";

const title = "Terms of Service — BestConvert";
const description = "Terms of Service for using BestConvert's 22 online PDF tools, including acceptable use, conversion limitations, and temporary file retention.";

export const metadata = pageMetadata(title, description, "/terms");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/terms" />
      <TermsPage />
    </>
  );
}
