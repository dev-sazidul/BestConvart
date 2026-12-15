import { JsonLd } from "@/components/seo/JsonLd";
import { BestConvertVsSmallpdfPage } from "@/views/BestConvertVsSmallpdfPage";
import { pageMetadata } from "@/lib/metadata";

const title = "BestConvert vs Smallpdf — Free PDF Converter Comparison";
const description =
  "Compare BestConvert and Smallpdf: price, account, daily limits, file size and PDF tools. BestConvert offers 22 free PDF tools with no account required.";

export const metadata = pageMetadata(title, description, "/bestconvert-vs-smallpdf");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/bestconvert-vs-smallpdf" />
      <BestConvertVsSmallpdfPage />
    </>
  );
}
