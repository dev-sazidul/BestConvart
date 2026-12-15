import { JsonLd } from "@/components/seo/JsonLd";
import { BestConvertVsIlovepdfPage } from "@/views/BestConvertVsIlovepdfPage";
import { pageMetadata } from "@/lib/metadata";

const title = "BestConvert vs iLovePDF — Free PDF Converter Comparison";
const description =
  "Compare BestConvert and iLovePDF: price, account, limits, file size and PDF tools. BestConvert offers 22 free PDF tools with no account required.";

export const metadata = pageMetadata(title, description, "/bestconvert-vs-ilovepdf");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/bestconvert-vs-ilovepdf" />
      <BestConvertVsIlovepdfPage />
    </>
  );
}
