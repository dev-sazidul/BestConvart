import { JsonLd } from "@/components/seo/JsonLd";
import { HelpPage } from "@/views/HelpPage";
import { pageMetadata } from "@/lib/metadata";

const title = "PDF Tool Help & Limits — BestConvert";
const description = "Complete guide to BestConvert's 22 PDF tools, per-tool file and page limits, supported formats, OCR and password rules, and temporary file retention.";

export const metadata = pageMetadata(title, description, "/help");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/help" />
      <HelpPage />
    </>
  );
}
