import { JsonLd } from "@/components/seo/JsonLd";
import { BestConvertVsSejdaPage } from "@/views/BestConvertVsSejdaPage";
import { pageMetadata } from "@/lib/metadata";

const title = "BestConvert vs Sejda — Free PDF Converter Comparison";
const description =
  "Compare BestConvert and Sejda: price, account, limits, file size and PDF tools. BestConvert offers 22 free PDF tools with no account required.";

export const metadata = pageMetadata(title, description, "/bestconvert-vs-sejda");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/bestconvert-vs-sejda" />
      <BestConvertVsSejdaPage />
    </>
  );
}
