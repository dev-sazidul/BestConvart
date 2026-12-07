import { JsonLd } from "@/components/seo/JsonLd";
import { AboutPage } from "@/views/AboutPage";
import { pageMetadata } from "@/lib/metadata";

const title = "About BestConvert — Free Online PDF Tools";
const description = "Learn about BestConvert, our 22 free online PDF tools, how uploaded files are processed and deleted, and parent studio FutureSolutionAI in Dhaka.";

export const metadata = pageMetadata(title, description, "/about");

export default function Page() {
  return (
    <>
      <JsonLd title={title} description={description} path="/about" />
      <AboutPage />
    </>
  );
}
