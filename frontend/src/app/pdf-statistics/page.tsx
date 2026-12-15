import { JsonLd } from "@/components/seo/JsonLd";
import { PdfStatisticsPage } from "@/views/PdfStatisticsPage";
import { pageMetadata } from "@/lib/metadata";

const title = "PDF Statistics 2026 — How People Use PDF Files";
const description =
  "Key PDF statistics: file usage, mobile viewing, e-signature growth and document workflows, with sources. Plus free PDF tools from BestConvert.";

export const metadata = pageMetadata(title, description, "/pdf-statistics");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/pdf-statistics" />
      <PdfStatisticsPage />
    </>
  );
}
