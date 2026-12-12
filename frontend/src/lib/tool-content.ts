export type ToolFaq = { question: string; answer: string };

export type ToolCopy = {
  heading: string;
  limitSummary?: string;
  howItWorksHeading?: string;
  intro: string;
  extraIntro?: string[];
  stepsHeading?: string;
  steps: string[];
  useCasesHeading?: string;
  useCases?: string[];
  tipsHeading?: string;
  tips?: string[];
  limitsHeading?: string;
  limits: string;
  detailsParagraphs?: string[];
  detailsBullets?: string[];
  faqsHeading?: string;
  faqs: ToolFaq[];
  guideLink?: { to: string; label: string };
  related: string[];
};

export const toolContent: Record<string, ToolCopy> = {
  "merge-pdf": {
    heading: "Merge PDF online",
    limitSummary:
      "Combine 2 to 20 PDF files per task — up to 25 MB and 150 pages per input file, and up to 100 MB in total.",
    howItWorksHeading: "How Merge PDF works",
    intro:
      "Use this free Merge PDF tool when two or more separate PDF documents need to become one organized file. You choose the exact sequence in the queue, and the server appends every page from top to bottom into a single downloadable PDF.",
    extraIntro: [
      "Before combining anything, BestConvert verifies that each upload is a genuine, readable PDF rather than a renamed image or damaged file. Pages are copied directly as native PDF page streams without rasterizing text or re-encoding embedded images, so sharp typography, vector graphics, and original page dimensions stay intact.",
    ],
    stepsHeading: "How to merge PDF files step by step",
    steps: [
      "Select at least two PDF files (up to 20 files in one task) or drag and drop them into the upload box.",
      "Arrange your file order: drag items up or down on desktop, or tap the Up and Down arrow buttons on mobile and touchscreens.",
      "Use Add more files if you need to include additional PDFs before reaching the 20-file or 100 MB task cap.",
      "Click Merge PDF and download your combined bestconvert-merged.pdf document.",
    ],
    useCasesHeading: "When to use Merge PDF",
    useCases: [
      "Job and university applications: Join a cover letter, resume, academic transcripts, and reference letters into one single upload when a portal only provides one file slot.",
      "Monthly accounting and client billing: Combine multiple vendor invoices, purchase orders, and expense receipts in chronological order before sending them to bookkeepers.",
      "Signed contracts and addenda: Attach a freshly scanned signature page or appendix onto the end of a digital agreement without re-exporting the entire contract.",
      "Study packets and board reports: Bundle separate lecture handouts, slide exports, and financial summaries into a single reading packet so recipients open one attachment instead of ten.",
      "Travel and event folders: Keep flight confirmations, hotel bookings, and entry passes together in departure order for quick offline access on your phone.",
    ],
    tipsHeading: "Practical tips for cleaner merged PDFs",
    tips: [
      "Number filenames beforehand (such as 01-cover.pdf, 02-report.pdf, 03-appendix.pdf) when combining a dozen or more files so spotting the right sequence takes seconds.",
      "Fix sideways scans before or after merging with [Rotate PDF](/rotate-pdf) if one scanned sheet was captured upside down or at 90 degrees.",
      "Need to insert a document in the middle of an existing PDF? Use [Split PDF](/split-pdf) to divide the first PDF into two parts, then merge Part 1, your insert, and Part 2 in order.",
      "If combining several scan-heavy files pushes the finished PDF above an email attachment cap, run the merged output through [Compress PDF](/compress-pdf) or stamp sequential numbers across the unified packet with [Page numbers](/page-numbers).",
    ],
    limitsHeading: "Supported formats, limits, and file handling",
    limits:
      "Merge PDF accepts genuine .pdf files only—at least 2 and up to 20 PDFs per task. Each individual PDF can be up to 25 MB and up to 150 pages, with a 100 MB combined upload limit per task. Because the 150-page check applies to each input PDF individually, your merged output can exceed 150 pages when joining several multi-page documents.",
    detailsParagraphs: [
      "Mixed page sizes and orientations (for example, an A4 portrait contract followed by a wide landscape spreadsheet export) are preserved page by page without cropping. Keep in mind that the merger joins visual pages only: interactive outline bookmarks, document-level JavaScript, and duplicate fillable form field names are not merged or rewritten.",
      "Common upload errors happen when one file in the batch is encrypted, corrupted, or actually a photo. Unlock known passwords first with [Unlock PDF](/unlock-pdf), attempt structural recovery on unreadable files with [Repair PDF](/repair-pdf), or convert camera photos into PDFs first with [JPG to PDF](/jpg-to-pdf). For privacy, uploaded originals are deleted as soon as processing completes, and the merged download link expires automatically after about 1 hour.",
    ],
    faqsHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Can I change the page order before merging?",
        answer:
          "Yes. Drag the files into the order you want on larger screens, or use the Up and Down arrow buttons next to each file. The finished PDF follows that exact file order from top to bottom.",
      },
      {
        question: "How many PDFs can I merge at once?",
        answer:
          "You can merge between 2 and 20 PDF files in a single task, with each file up to 25 MB and 150 pages, and up to 100 MB across the whole upload. If you have more than 20 files, merge them in batches and combine the resulting PDFs.",
      },
      {
        question: "Does merging keep bookmarks and form fields?",
        answer:
          "The tool joins the pages cleanly in order. It does not copy interactive bookmark trees, comments, or merge interactive form fields across separate documents.",
      },
      {
        question: "Does merging PDFs reduce text or image quality?",
        answer:
          "No. Pages are appended directly without rasterizing vector text or recompressing embedded images, so visual quality and text sharpness remain identical to your source PDFs.",
      },
      {
        question: "Why was one of my PDFs rejected as password-protected or invalid?",
        answer:
          "Encrypted PDFs cannot be read without a password, and non-PDF or truncated files fail content validation. Remove a known password first using Unlock PDF, or run damaged files through Repair PDF before merging.",
      },
      {
        question: "Are my uploaded PDFs deleted after merging?",
        answer:
          "Yes. Original uploaded files are deleted from the temporary job folder immediately after the merged PDF is created, and the finished download is removed automatically after about 1 hour.",
      },
    ],
    guideLink: {
      to: "/blog/how-to-merge-pdf-online-free",
      label: "Read the Merge PDF Guide",
    },
    related: ["split-pdf", "compress-pdf", "rotate-pdf", "page-numbers", "jpg-to-pdf", "unlock-pdf"],
  },
  "split-pdf": {
    heading: "Split PDF online",
    intro:
      "Split a PDF online when you only need some pages, one file per page, or equal groups of pages. A single result downloads as a PDF. Several results download as a ZIP.",
    steps: [
      "Add one PDF.",
      "Choose page ranges, every page, or a split every few pages.",
      "Download the PDF or the ZIP of the parts.",
    ],
    limits:
      "This tool splits pages. It does not extract a photo from inside a page or unlock a password-protected PDF.",
    faqs: [
      {
        question: "Can I extract only a few pages?",
        answer: "Yes. Enter the page ranges you need and the other pages stay out of the download.",
      },
      {
        question: "What do I get if every page is split?",
        answer: "Each page becomes its own PDF, and those files are packed into a ZIP.",
      },
      {
        question: "Can I split more than one PDF in the same task?",
        answer: "No. Split PDF takes one document so the page numbers stay clear.",
      },
    ],
    guideLink: {
      to: "/blog/how-to-split-pdf-extract-pages-securely",
      label: "Read the Split PDF Guide",
    },
    related: ["merge-pdf", "rotate-pdf", "pdf-to-jpg"],
  },
  "compress-pdf": {
    heading: "Compress PDF online",
    limitSummary:
      "Compress 1 to 20 PDF files per task — up to 25 MB and 150 pages per file, and up to 100 MB in total.",
    howItWorksHeading: "How Compress PDF works",
    intro:
      "Compress a PDF online when a document is too large to email, upload to an application portal, or share quickly over mobile data. PDFs usually grow large because of high-megapixel scanned pages, embedded camera photos, duplicate font streams, or leftover editing objects.",
    extraIntro: [
      "BestConvert gives you three compression levels tailored to how your file was built. High quality tidies internal PDF streams, strips unused objects, and deflates font and image containers without visibly altering photos. Recommended also downsamples and recompresses heavy embedded images (targeting 120 DPI) while keeping digital text as crisp selectable vectors. Smallest size tests stronger image reduction (96 DPI) alongside a full-page raster candidate for image-heavy files, then automatically selects whichever valid output achieved the smallest byte count—and keeps your original file untouched if compression would not make it smaller.",
    ],
    stepsHeading: "How to compress a PDF step by step",
    steps: [
      "Add between 1 and 20 PDF files (up to 25 MB and 150 pages each, 100 MB total).",
      "Select High quality, Recommended, or Smallest size depending on how much image reduction you want.",
      "Click Compress PDF to optimize your files on the server.",
      "Check the final file size and savings note on the result screen, download your PDF (or ZIP for multiple files), and open it to verify clarity.",
    ],
    useCasesHeading: "When to use Compress PDF",
    useCases: [
      "Job, visa, and university portals: Shrink scanned diplomas, transcripts, ID documents, and resumes to fit strict upload caps (see our guide on [compressing PDFs under 100KB or 200KB](/blog/compress-pdf-under-100kb-200kb)).",
      "Email attachments: Reduce multi-page proposals, signed agreements, and illustrated brochures so they stay comfortably below common 10 MB to 25 MB mail server limits.",
      "Messaging and mobile sharing: Make manuals, invoices, and school handouts faster to send and open over WhatsApp, Telegram, Slack, or metered cellular connections.",
      "Website downloads: Optimize public PDFs—such as restaurant menus, product catalogs, or event programs—so visitors on phones load them faster.",
      "Batch archive cleanup: Upload up to 20 scanned statements at once and download all optimized copies together in a single ZIP archive.",
    ],
    tipsHeading: "Practical tips for choosing quality and checking results",
    tips: [
      "Start with Recommended for mixed text-and-photo documents: selectable text and vector logos remain sharp while embedded photographs drop significantly in size.",
      "Use Smallest size only when hitting a strict portal cap on scanned pages, because aggressive JPEG compression and 96 DPI downsampling will visibly soften fine details and convert pages with images into compressed page bitmaps.",
      "Avoid printing digital documents just to scan them back in—converting directly from [Word to PDF](/word-to-pdf) or extracting only required pages with [Split PDF](/split-pdf) produces much smaller, sharper PDFs.",
      "Always inspect the downloaded PDF at 100% zoom before submitting it to an official portal, checking that small footnotes, signatures, stamps, and QR or barcodes remain easy to read.",
    ],
    limitsHeading: "Supported formats, limits, and what to expect",
    limits:
      "Compress PDF accepts 1 to 20 genuine .pdf files per task, up to 25 MB and 150 pages per PDF, and up to 100 MB total per upload. One input PDF returns a direct .pdf download; compressing two or more PDFs returns a .zip archive containing each compressed file.",
    detailsParagraphs: [
      "How much a file shrinks depends entirely on what is inside it—no honest tool can guarantee a fixed compression percentage or target kilobyte size. Scanned color pages and uncompressed smartphone photos often shrink dramatically, whereas a short, text-only PDF exported cleanly from Word or LaTeX may already be near its minimum size. When no smaller output is possible, the result panel lets you know that the size stayed about the same.",
      "Password-protected PDFs are rejected—if you know the password and have permission, remove encryption first with [Unlock PDF](/unlock-pdf) and optionally re-encrypt afterward with [Protect PDF](/protect-pdf). Damaged PDFs that fail validation can be checked with [Repair PDF](/repair-pdf). Uploaded originals are deleted immediately after processing finishes, and finished downloads expire automatically after about 1 hour.",
    ],
    faqsHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Why is my compressed PDF almost the same size?",
        answer:
          "Text-only PDFs and files whose images are already heavily compressed have very little redundant data left to remove. Rather than returning a bloated file, BestConvert keeps the compact version and notes on the result screen that the size stayed about the same.",
      },
      {
        question: "Will the text stay readable?",
        answer:
          "In High quality and Recommended modes, digital vector text is not rasterized and stays crisp at any zoom level while embedded images are optimized. Smallest size applies stronger 96 DPI reduction to image-containing PDFs, which can soften scanned text and photos.",
      },
      {
        question: "Can I compress several PDFs together?",
        answer:
          "Yes. You can add up to 20 PDF files in one task (up to 25 MB and 150 pages per file, and 100 MB total). Multiple compressed PDFs are packaged into a single ZIP download.",
      },
      {
        question: "Which compression level should I choose?",
        answer:
          "Choose Recommended for everyday email and portal uploads, High quality when preserving photo sharpness matters most, and Smallest size when shrinking large scans as much as possible is more important than fine image detail.",
      },
      {
        question: "Can compression accidentally make my PDF larger?",
        answer:
          "No. The server compares every compressed candidate against your original file byte-for-byte and keeps the original if re-encoding would increase the file size.",
      },
      {
        question: "How are my files handled for privacy?",
        answer:
          "Files are processed in an isolated temporary folder on the server. Your uploaded originals are deleted right after compression completes, and the download link is automatically deleted after about 1 hour.",
      },
    ],
    guideLink: {
      to: "/blog/how-to-compress-pdf-online-free",
      label: "Read the PDF Compression Guide",
    },
    related: ["merge-pdf", "split-pdf", "pdf-to-jpg", "jpg-to-pdf", "word-to-pdf", "unlock-pdf"],
  },
  "rotate-pdf": {
    heading: "Rotate PDF pages online",
    intro:
      "Rotate PDF pages that were scanned sideways or upside down. Turn every page, or list only the pages that need a quarter, half, or three-quarter turn.",
    steps: [
      "Add 1 to 20 PDF files.",
      "Choose 90, 180, or 270 degrees clockwise.",
      "Keep All pages selected to turn every page, or choose Custom range and enter the page numbers to rotate, then download.",
    ],
    limits:
      "Rotation is clockwise only. Pages you do not list stay as they are. A password-protected PDF is rejected.",
    faqs: [
      {
        question: "Can I rotate a single page?",
        answer: "Yes. Enter that page number and the other pages stay in their original orientation.",
      },
      {
        question: "Which direction does the page turn?",
        answer: "Pages turn clockwise by 90, 180, or 270 degrees.",
      },
      {
        question: "Does rotating crop the page?",
        answer: "No. The page turns. The tool does not crop, resize, or rewrite the content.",
      },
    ],
    related: ["merge-pdf", "split-pdf", "compress-pdf"],
  },
  "pdf-to-jpg": {
    heading: "PDF to JPG converter",
    limitSummary:
      "Convert 1 PDF at a time — up to 25 MB and up to 150 pages per document.",
    howItWorksHeading: "How PDF to JPG conversion works",
    intro:
      "Convert PDF pages into standard JPG images when you need a flat, universally viewable picture of one page or an entire document. You pick the output resolution and page range, and BestConvert renders each selected page into an optimized RGB JPEG.",
    extraIntro: [
      "During conversion, the server renders every chosen page—including embedded fonts, vector diagrams, tables, highlights, and transparent overlays—into a clean raster image at 96, 150, or 200 DPI. Converting a single page gives you an immediate .jpg download, while converting two or more pages bundles the numbered images (page-001.jpg, page-002.jpg, and so on) into a single .zip archive.",
    ],
    stepsHeading: "How to convert PDF to JPG step by step",
    steps: [
      "Select one PDF file (up to 25 MB and 150 pages) or drop it into the upload area.",
      "Pick an image resolution: Screen (96 DPI), Standard (150 DPI), or High (200 DPI).",
      "Keep All pages selected to export the full document, or choose Custom range and enter pages like 1, 3-5.",
      "Click Convert to JPG and download your single .jpg image or .zip archive of page images.",
    ],
    useCasesHeading: "When JPG images are more useful than a PDF",
    useCases: [
      "Social media and announcements: Share an event flyer, restaurant menu, certificate, or schedule on Instagram, Facebook, LinkedIn, or community boards that accept images rather than PDF files.",
      "Inserting pages into documents and slides: Drop a rendered chart, architectural drawing, or signed form page directly into Word, Google Docs, Notion, or web articles as a standard image.",
      "Instant previews in chat apps: Send a single invoice page, timetable, or ticket screenshot in messaging threads so recipients can read it inline without opening a separate PDF viewer.",
      "Website thumbnails and cover previews: Generate crisp cover-page previews (using Custom range: 1) for e-books, whitepapers, and downloadable reports.",
      "Locking complex visual layouts: Share pages containing custom typography or intricate vector artwork without worrying about missing fonts in older PDF readers.",
    ],
    tipsHeading: "Practical tips for resolution and page ranges",
    tips: [
      "Match DPI to how the image will be viewed: Screen (96 DPI) keeps file sizes light for thumbnails and quick previews, Standard (150 DPI) balances clarity and size for everyday sharing, and High (200 DPI) preserves sharper small text, tables, and fine line art.",
      "Use Custom range (for example, 1 or 4-6) when you only need a cover or specific exhibit from a long report—extracting a single page downloads directly as a .jpg without needing to unzip an archive.",
      "Straighten sideways scans first with [Rotate PDF](/rotate-pdf) before converting so every exported JPG image lands right-side up.",
      "Remember that a JPG is a flat pixel picture rather than an editable text document—if you actually want to edit paragraphs or spreadsheet cells, use [PDF to Word](/pdf-to-word) or [PDF to Excel](/pdf-to-excel) instead.",
    ],
    limitsHeading: "Supported formats, limits, and file handling",
    limits:
      "PDF to JPG processes 1 genuine .pdf file per task, up to 25 MB and up to 150 pages. Output images are saved in RGB JPEG format (.jpg), packed into a .zip archive whenever two or more pages are exported. Extremely large poster or blueprint pages that would exceed the 40-megapixel safety cap are automatically scaled down so conversion finishes reliably, and a note is shown on the result screen.",
    detailsParagraphs: [
      "Common errors occur when a custom page range is typed backwards (such as 5-2 instead of 2-5), references a page number beyond the end of the PDF, or when the uploaded PDF is encrypted. Unlock password-protected documents you are authorized to open using [Unlock PDF](/unlock-pdf), or recover unreadable files first with [Repair PDF](/repair-pdf).",
      "For your privacy, the uploaded PDF is deleted from temporary storage as soon as image rendering finishes, and your JPG or ZIP download is automatically deleted after about 1 hour.",
    ],
    faqsHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Do I get one image per page?",
        answer:
          "Yes. Each selected PDF page is rendered as its own separate JPG image. It does not extract individual embedded photos from inside a page.",
      },
      {
        question: "Which resolution should I choose?",
        answer:
          "Choose Screen (96 DPI) for lightweight web thumbnails, Standard (150 DPI) for balanced everyday sharing, or High (200 DPI) for sharper text, dense tables, and zoomable detail—keeping in mind that higher DPI creates larger JPG files.",
      },
      {
        question: "Can I turn the JPG files back into a PDF?",
        answer:
          "Yes. Upload up to 20 JPG images into JPG to PDF to arrange them in order and compile them back into a single PDF.",
      },
      {
        question: "Why did my download come as a ZIP file instead of a JPG?",
        answer:
          "When you convert a single page (either a 1-page PDF or a Custom range of one page), the image downloads directly as a .jpg file. When two or more pages are converted, BestConvert packages all numbered JPGs into one convenient .zip file.",
      },
      {
        question: "Can I convert only specific pages instead of the whole PDF?",
        answer:
          "Yes. Switch Pages from All pages to Custom range and enter page numbers or ranges separated by commas, such as 1, 3-5, 10.",
      },
      {
        question: "Can I convert more than one PDF at the same time?",
        answer:
          "PDF to JPG converts one PDF per task so page numbering and custom ranges stay unambiguous. If you want to batch-convert pages from several PDFs at once, merge them first with Merge PDF.",
      },
    ],
    guideLink: {
      to: "/blog/how-to-convert-pdf-to-jpg-online-free",
      label: "Read the PDF to JPG Guide",
    },
    related: ["jpg-to-pdf", "compress-pdf", "split-pdf", "rotate-pdf", "pdf-to-word", "unlock-pdf"],
  },
  "jpg-to-pdf": {
    heading: "JPG to PDF converter",
    limitSummary:
      "Combine 1 to 20 JPG or JPEG images per task — up to 25 MB per image and up to 100 MB in total.",
    howItWorksHeading: "How JPG to PDF conversion works",
    intro:
      "Turn between 1 and 20 JPG or JPEG images into a single, cleanly ordered PDF document. Whether you photographed multi-page forms on your phone or scanned receipts on a flatbed scanner, you control the exact sequence and page layout before building the PDF.",
    extraIntro: [
      "When you upload images, BestConvert verifies genuine JPEG file headers (not just the filename), automatically reads camera EXIF orientation metadata so vertical phone photos stand upright instead of sideways, and places each image onto its own page in RGB color. Choose Fit image for borderless pages tailored to each photo's dimensions, or standardize every page on A4 or US Letter paper with customizable orientation and margins.",
    ],
    stepsHeading: "How to convert JPG to PDF step by step",
    steps: [
      "Select 1 to 20 .jpg or .jpeg files (up to 25 MB per image, 100 MB total) or drag them into the dropzone.",
      "Arrange your page sequence by dragging files on desktop or tapping the Up and Down arrows on mobile.",
      "Choose a Page size: Fit image, A4, or Letter. If you pick A4 or Letter, also choose Portrait or Landscape orientation and None, Small, or Medium margins.",
      "Click Create PDF and download your finished bestconvert-images.pdf document.",
    ],
    useCasesHeading: "When image-to-PDF conversion is useful",
    useCases: [
      "Application and portal submissions: Combine front-and-back ID photos, signed forms, and certificates into one PDF when government, banking, or university portals only accept a single PDF upload.",
      "Expense reports and bookkeeping: Assemble smartphone photos of meal, taxi, and supplier receipts in date order into a neat multi-page reimbursement packet.",
      "Handwritten notes and assignments: Compile photographed notebook pages, math worksheets, or whiteboard sketches into one sequential PDF for class submission.",
      "Visual portfolios and proof sheets: Package photography selects, design mockups, or property inspection photos into one easy-to-scroll PDF handout.",
      "Printable archival copies: Place uneven image scans onto uniform A4 or US Letter pages with clean margins so office printers produce consistent sheets.",
    ],
    tipsHeading: "Practical tips for preparing a professional PDF",
    tips: [
      "Photograph paper documents straight from above in even daylight to avoid harsh shadows and skewed edges—see our detailed guide on [preparing, cropping, and reordering JPG images before merging](/blog/prepare-jpg-images-before-merging-pdf).",
      "Choose A4 or Letter with Small margins whenever your photos have different dimensions or will be printed; choose Fit image when sharing slides, artwork, or screenshots meant for full-bleed screen viewing.",
      "Need to combine more than 20 JPGs into one document? Convert them in batches of up to 20 images, then join the resulting PDFs in seconds with [Merge PDF](/merge-pdf).",
      "Want Ctrl+F text search or a smaller file size afterward? Run [OCR PDF](/ocr-pdf) on the generated PDF to add a searchable text layer, or pass photo-heavy outputs through [Compress PDF](/compress-pdf).",
    ],
    limitsHeading: "Supported formats, limits, and file handling",
    limits:
      "JPG to PDF strictly accepts genuine .jpg and .jpeg files—between 1 and 20 images per task, up to 25 MB and 40 megapixels per image, and up to 100 MB across the entire upload. PNG, WebP, HEIC, GIF, and renamed non-JPEG files are rejected during content inspection. Each uploaded image becomes one page in the resulting PDF.",
    detailsParagraphs: [
      "In A4 and Letter modes, images are scaled proportionally and centered inside the printable area so photos are never stretched or cropped. If an older scanner saved a photo upside down without EXIF rotation tags, you can turn specific pages afterward using [Rotate PDF](/rotate-pdf), or add password protection before sharing with [Protect PDF](/protect-pdf).",
      "All uploaded JPG originals are deleted from the server immediately once your PDF is generated, and the finished PDF download expires and is removed automatically after about 1 hour.",
    ],
    faqsHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Can I add a PNG, WebP, or HEIC image?",
        answer:
          "No. This tool accepts genuine .jpg and .jpeg files only, verified from the file's binary header rather than just its filename extension. Convert PNG, WebP, or HEIC images to JPG first before uploading.",
      },
      {
        question: "How many JPG images can I put in one PDF?",
        answer:
          "You can upload and reorder between 1 and 20 JPG or JPEG images in a single task (up to 25 MB per image and 100 MB total). For larger sets, create multiple PDFs and join them with Merge PDF.",
      },
      {
        question: "What does Fit image mean compared to A4 or Letter?",
        answer:
          "Fit image sizes each PDF page to match the exact proportions of its photo with no white borders. A4 and Letter place every photo centered onto a standard paper sheet, with your choice of Portrait or Landscape orientation and None, Small, or Medium margins.",
      },
      {
        question: "Will vertical smartphone photos appear sideways in the PDF?",
        answer:
          "No. BestConvert automatically applies camera EXIF orientation metadata before placing each image, so upright phone photos stay upright. If a scan was saved sideways without EXIF data, fix that page afterward with Rotate PDF.",
      },
      {
        question: "Does JPG to PDF make scanned text selectable or searchable?",
        answer:
          "JPG to PDF places your pictures onto PDF pages without altering the image content. If you want selectable or searchable text on scanned pages, run the finished file through OCR PDF.",
      },
      {
        question: "Are my uploaded photos kept on the server?",
        answer:
          "No. Uploaded images are removed as soon as the PDF is built, and the temporary download link is deleted automatically after about 1 hour.",
      },
    ],
    guideLink: {
      to: "/blog/how-to-convert-jpg-to-pdf-online-free",
      label: "Read the JPG to PDF Guide",
    },
    related: ["pdf-to-jpg", "merge-pdf", "compress-pdf", "ocr-pdf", "rotate-pdf", "protect-pdf"],
  },
  "pdf-to-word": {
    heading: "PDF to Word converter",
    intro:
      "Convert a PDF to an editable Word document. Selectable text, tables, and images are copied into the DOCX. A complex layout may not match the PDF exactly.",
    steps: [
      "Add one PDF that contains selectable text.",
      "Start the conversion and wait for the Word file.",
      "Open the DOCX and check headings, tables, and spacing before you share it.",
    ],
    limits:
      "Scanned pages without selectable text require [OCR PDF](/ocr-pdf) first. Columns, text boxes, and tight layouts can move.",
    faqs: [
      {
        question: "Will the Word file look exactly like the PDF?",
        answer: "Not always. Simple text usually comes across. Complex layouts, columns, and decorative spacing can change.",
      },
      {
        question: "Can it convert a scanned PDF?",
        answer: "Not directly. Scanned pages are images without selectable text—run OCR PDF first to add a searchable text layer before converting to Word.",
      },
      {
        question: "Which Word format do I download?",
        answer: "The download is a .docx file you can open in Word or another editor that supports DOCX.",
      },
    ],
    related: ["word-to-pdf", "pdf-to-excel", "pdf-to-powerpoint"],
  },
  "word-to-pdf": {
    heading: "Word to PDF converter",
    intro:
      "Convert a Word document to PDF from a .doc or .docx file. The converter checks the file contents, so renaming another file to .docx will not work.",
    steps: [
      "Add one .doc or .docx file.",
      "Start the conversion.",
      "Download the PDF and review pages where a special font might have been substituted.",
    ],
    limits:
      "Fonts that are not installed on the server are substituted, so a line can wrap differently. The tool converts one Word file at a time.",
    faqs: [
      {
        question: "Do you accept both DOC and DOCX?",
        answer: "Yes. Both .doc and .docx are accepted after the file contents are checked.",
      },
      {
        question: "Why does the PDF look slightly different?",
        answer: "A font that is not on the server is replaced. That can change line breaks or spacing.",
      },
      {
        question: "Can I convert the PDF back to Word?",
        answer: "Yes. Use PDF to Word, then check the layout because the two conversions are not perfect mirrors.",
      },
    ],
    related: ["pdf-to-word", "excel-to-pdf", "powerpoint-to-pdf"],
  },
  "pdf-to-excel": {
    heading: "PDF to Excel converter",
    intro:
      "Convert PDF tables into an Excel workbook. Each detected table is placed on a sheet. A page with no table contributes its selectable text in rows instead.",
    steps: [
      "Add one PDF that has real tables or selectable text.",
      "Start the conversion.",
      "Open the workbook and check that columns still line up.",
    ],
    limits:
      "This is not a picture of the page. Scanned tables without selectable text cannot be extracted. Merged cells and unusual layouts may need cleanup.",
    faqs: [
      {
        question: "Does every page become a spreadsheet image?",
        answer: "No. The tool extracts tables and selectable text. It does not paste a picture of the page into Excel.",
      },
      {
        question: "What happens when a page has no table?",
        answer: "Selectable text from that page is listed in rows. A scanned page with no text cannot be converted.",
      },
      {
        question: "Will the columns match the PDF exactly?",
        answer: "Simple tables usually do. Complex or nested tables can shift and should be reviewed.",
      },
    ],
    guideLink: {
      to: "/blog/convert-pdf-tables-to-excel-cleanly",
      label: "Read the PDF to Excel Guide",
    },
    related: ["excel-to-pdf", "pdf-to-word", "pdf-to-powerpoint"],
  },
  "excel-to-pdf": {
    heading: "Excel to PDF converter",
    intro:
      "Convert an Excel spreadsheet to PDF from an .xls or .xlsx workbook. The file type is checked from its contents before the PDF is created.",
    steps: [
      "Add one .xls or .xlsx file.",
      "Start the conversion.",
      "Download the PDF and check wide sheets, where columns can land on more than one page.",
    ],
    limits:
      "A wide sheet may break across pages. Fonts that are not installed on the server are substituted. Macros are not run.",
    faqs: [
      {
        question: "Are both XLS and XLSX supported?",
        answer: "Yes. Both formats are accepted after the file contents are checked.",
      },
      {
        question: "Will every sheet be included?",
        answer: "The workbook is printed to PDF. Very wide sheets can span multiple pages, so review the download.",
      },
      {
        question: "Can I turn the PDF tables back into Excel?",
        answer: "Yes. Use PDF to Excel. Review the cells, because a PDF table is not always a perfect spreadsheet.",
      },
    ],
    related: ["pdf-to-excel", "word-to-pdf", "powerpoint-to-pdf"],
  },
  "pdf-to-powerpoint": {
    heading: "PDF to PowerPoint converter",
    intro:
      "Convert PDF pages into PowerPoint slides. Editable mode places selectable text on the slides. Picture mode keeps each page as an image when the layout matters more than editing.",
    steps: [
      "Add one PDF.",
      "Choose editable text or a picture of each page.",
      "Download the PPTX and check the slides.",
    ],
    limits:
      "Editable mode can move complex layouts. Picture mode keeps the look but the text is not editable. Scanned text is not recognized with OCR.",
    faqs: [
      {
        question: "When should I use picture mode?",
        answer: "Use picture mode when the page design matters more than editing the words. Each page becomes an image on a slide.",
      },
      {
        question: "Is the editable text identical to the PDF?",
        answer: "Selectable text is copied, but columns and tight layouts may not land in the same place.",
      },
      {
        question: "Can I save the slides as a PDF again?",
        answer: "Yes. Use PowerPoint to PDF after you finish editing the deck.",
      },
    ],
    related: ["powerpoint-to-pdf", "pdf-to-word", "pdf-to-jpg"],
  },
  "powerpoint-to-pdf": {
    heading: "PowerPoint to PDF converter",
    intro:
      "Convert a PowerPoint presentation to PDF from a .ppt or .pptx file. The converter checks the file contents before it builds the PDF.",
    steps: [
      "Add one .ppt or .pptx file.",
      "Start the conversion.",
      "Download the PDF and review slides that use an unusual font.",
    ],
    limits:
      "Fonts missing on the server are substituted. Animations and speaker notes are not a separate interactive slideshow in the PDF.",
    faqs: [
      {
        question: "Do you accept PPT and PPTX?",
        answer: "Yes. Both .ppt and .pptx are accepted after the file contents are checked.",
      },
      {
        question: "Are animations kept?",
        answer: "The PDF shows the slides as pages. It is not an interactive slideshow, so animations are not played.",
      },
      {
        question: "Can I edit the slides after converting to PDF?",
        answer: "Use PDF to PowerPoint if you need slides again. Check the layout after that conversion.",
      },
    ],
    related: ["pdf-to-powerpoint", "word-to-pdf", "excel-to-pdf"],
  },
  "html-to-pdf": {
    heading: "HTML to PDF converter",
    intro:
      "Convert HTML to PDF from a file you upload or from a public http or https address. Private, local, and file addresses are blocked.",
    steps: [
      "Upload an .html or .htm file, or enter a public web address.",
      "Choose A4 or Letter.",
      "Download the PDF.",
    ],
    limits:
      "An uploaded HTML file is rendered without scripts and without network access, so external images and JavaScript will not run. Pages that need a login cannot be fetched.",
    faqs: [
      {
        question: "Can I convert a local or private address?",
        answer: "No. Local, private, and file addresses are blocked. Only a public http or https address is requested.",
      },
      {
        question: "Will JavaScript on my HTML file run?",
        answer: "No. Uploaded HTML is rendered with scripts and network access turned off.",
      },
      {
        question: "Can I choose the paper size?",
        answer: "Yes. Choose A4 or US Letter before the PDF is created.",
      },
    ],
    related: ["word-to-pdf", "jpg-to-pdf", "pdf-to-pdfa"],
  },
  "pdf-to-pdfa": {
    heading: "PDF to PDF/A converter",
    intro:
      "Convert a PDF to PDF/A-1b, PDF/A-2b, or PDF/A-3b for a more archival copy. Before the download is offered, the file is checked for a PDF/A marker, an output intent, and a readable structure.",
    steps: [
      "Add one PDF.",
      "Choose PDF/A-1b, PDF/A-2b, or PDF/A-3b.",
      "Download the file after the marker check passes.",
    ],
    limits:
      "The check is not a full ISO or veraPDF certification. Some PDFs with unusual fonts, transparency, or encryption cannot be converted.",
    faqs: [
      {
        question: "Is this a certified PDF/A file?",
        answer: "The converter writes PDF/A markers and checks that those markers, an output intent, and the page structure are present. That is not a full ISO certification.",
      },
      {
        question: "Which PDF/A level should I choose?",
        answer: "PDF/A-1b is the strictest common archive profile. PDF/A-2b and PDF/A-3b allow newer PDF features. Pick the level your archive asked for.",
      },
      {
        question: "Will a password-protected PDF convert?",
        answer: "No. Password-protected PDFs are rejected.",
      },
    ],
    related: ["compress-pdf", "merge-pdf", "html-to-pdf"],
  },
  "edit-pdf": {
    heading: "Edit PDF online",
    howItWorksHeading: "What you can edit in a PDF",
    intro:
      "Use BestConvert's free Edit PDF tool to preview pages in your browser and make targeted updates without desktop software. You can add text boxes, insert PNG or JPG images, place semi-transparent highlights, and replace selectable text lines on any page before downloading the updated file.",
    extraIntro: [
      "After upload, the server renders a page preview and maps selectable text blocks so you can position edits visually. Added text, highlights, and images layer onto the page without reflowing surrounding paragraphs, while in-place text replacements mask the original line with a white patch and insert your new wording.",
    ],
    stepsHeading: "How to edit a PDF step by step",
    steps: [
      "Upload one PDF file (up to 25 MB and 150 pages) to load the page preview.",
      "Use Previous page and Next page to move to the page you want to change.",
      "Click Add Text, Add Highlight, or Add Image (PNG or JPG), or toggle Edit existing text and click a detected line to replace its wording.",
      "Drag elements on the page to reposition them, adjust font size (6–72 pt), color, Width, or Height sliders, or click Remove to delete an item.",
      "Click Save edited PDF and download the updated document.",
    ],
    useCasesHeading: "Practical ways to use Edit PDF",
    useCases: [
      "Fixing typos on invoices and reports: Toggle Edit existing text to correct a client name, date, or reference number without rebuilding the source file.",
      "Filling flat, non-interactive forms: Place aligned text boxes on blank application lines or date fields when a PDF lacks fillable form fields.",
      "Adding logos, stamps, or diagrams: Insert PNG or JPG graphics onto proposals or certificates—EXIF smartphone orientation is corrected automatically.",
      "Reviewing contracts and study notes: Place yellow highlight boxes over key clauses or figures alongside short margin notes before sharing.",
    ],
    tipsHeading: "Helpful tips and common problems",
    tips: [
      "If Edit existing text finds no selectable text, the page is a flat scan or outlined artwork. Run [OCR PDF](/ocr-pdf) first to create a text layer, or use Add Text to annotate on top of the scan.",
      "Keep replacement wording close in length to the original line. Because text replacement patches a fixed rectangle rather than reflowing paragraphs, widen the box with the Width slider if longer wording feels tight.",
      "For multi-paragraph rewrites or custom brand fonts, convert with [PDF to Word](/pdf-to-word), edit in your word processor, and export back via [Word to PDF](/word-to-pdf).",
      "For handwritten signatures or repeated stamps across every page, [Sign PDF](/sign-pdf), [Watermark PDF](/watermark-pdf), and [Page numbers](/page-numbers) are faster than placing elements one by one.",
    ],
    limitsHeading: "Editing limits, compatibility, and file handling",
    limits:
      "Edit PDF accepts 1 PDF (up to 25 MB and 150 pages) plus up to 19 PNG or JPG images, capped at 20 files and 100 MB in total. Each image can be up to 25 MB and 40 megapixels, and each task supports up to 200 edit elements (up to 2,000 characters per text box).",
    detailsParagraphs: [
      "Password-protected PDFs must be unlocked first with [Unlock PDF](/unlock-pdf), and damaged files can be tested with [Repair PDF](/repair-pdf). Replacement text renders in Helvetica on a white patch, which works best on light backgrounds. Uploaded files and overlay images are deleted immediately after processing, and the edited download expires after about 1 hour.",
    ],
    faqsHeading: "Frequently asked questions",
    faqs: [
      {
        question: "Can I edit existing text in any PDF?",
        answer:
          "Selectable text lines in digital PDFs can be replaced using Edit existing text. Scanned pages or outlined text require OCR PDF first, or you can layer new text boxes over the page.",
      },
      {
        question: "How does replacing text affect fonts and layout?",
        answer:
          "Text replacement masks the selected text box with a white patch and inserts your wording in Helvetica without reflowing surrounding paragraphs.",
      },
      {
        question: "What image formats and limits apply to Add Image?",
        answer:
          "You can insert up to 19 PNG or JPG images per task (up to 25 MB and 40 megapixels each, within the 100 MB task limit). Smartphone photo rotation is corrected automatically.",
      },
      {
        question: "Can I move, resize, and remove edits across multiple pages?",
        answer:
          "Yes. Switch pages in the toolbar, drag any text box, highlight, or image into position, adjust Width and Height sliders, and remove items before saving.",
      },
      {
        question: "Why won't my password-protected PDF load?",
        answer:
          "Encrypted PDFs block preview rendering and edits. If you know the password and are authorized to edit the file, unlock it first with Unlock PDF.",
      },
      {
        question: "When should I edit here vs. converting to Word?",
        answer:
          "Use Edit PDF for quick fixes, flat forms, highlights, and logos. For heavy page rewrites or custom fonts, convert with PDF to Word first.",
      },
      {
        question: "Are my PDF and added images deleted after saving?",
        answer:
          "Yes. Uploaded PDFs and overlay images are deleted as soon as the edited file is built, and the download link expires automatically after about 1 hour.",
      },
    ],
    guideLink: {
      to: "/blog/convert-word-to-pdf-without-formatting-issues",
      label: "Read the Word to PDF Formatting Guide",
    },
    related: ["sign-pdf", "watermark-pdf", "ocr-pdf", "page-numbers", "pdf-to-word", "unlock-pdf"],
  },
  "watermark-pdf": {
    heading: "Watermark PDF online",
    intro:
      "Stamp a custom text or image watermark onto every page or selected pages of a PDF. Control opacity, rotation, position, size, and color.",
    steps: [
      "Upload the PDF you want to watermark.",
      "Choose text or image mode and set opacity, rotation, position, and page range.",
      "Apply the watermark and download the updated PDF.",
    ],
    limits:
      "Watermark PDF accepts 1 PDF (up to 25 MB and 150 pages) plus, in image mode, 1 PNG or JPG watermark image (up to 25 MB and 40 megapixels, within the 100 MB task limit). Watermarks are flattened onto the page in the downloaded PDF.",
    faqs: [
      {
        question: "Can I use my own logo as a watermark?",
        answer: "Yes. Switch to Image mode and upload a PNG or JPG logo, then adjust its scale, opacity, and position.",
      },
      {
        question: "Can I watermark only specific pages?",
        answer: "Yes. Choose Custom range and enter pages such as 1, 3-5 to leave other pages untouched.",
      },
      {
        question: "Can I tile a watermark across the entire page?",
        answer: "Yes. Select the Tile position to repeat the watermark across the page.",
      },
    ],
    related: ["page-numbers", "protect-pdf", "edit-pdf"],
  },
  "page-numbers": {
    heading: "Add page numbers to PDF",
    intro:
      "Insert clean, consistent page numbers into a PDF with customizable position, numbering format, font, size, color, and starting number.",
    steps: [
      "Upload one PDF document.",
      "Choose the position, format (such as 1, 1 / 5, or Page 1 of 5), font, size, and starting number.",
      "Generate and download the numbered PDF.",
    ],
    limits:
      "Page numbers are stamped at the chosen margin. Documents with very narrow margins may need a smaller font size.",
    faqs: [
      {
        question: "Can I start numbering from a number other than 1?",
        answer: "Yes. Set any starting number between 1 and 10,000, which is useful for appendices or multi-part reports.",
      },
      {
        question: "Can I skip the cover page?",
        answer: "Yes. Use Custom range (for example 2-10) so page 1 stays unnumbered.",
      },
      {
        question: "Which numbering formats are supported?",
        answer: "You can choose plain numbers (1), fraction style (1 / 5), Page 1, or Page 1 of 5.",
      },
    ],
    related: ["merge-pdf", "split-pdf", "watermark-pdf"],
  },
  "repair-pdf": {
    heading: "Repair PDF online",
    intro:
      "Recover damaged or malformed PDFs that fail to open cleanly. The tool attempts structural cross-reference rebuilding and Ghostscript re-distillation, returning a file only if validation passes.",
    steps: [
      "Upload the damaged PDF file.",
      "Start the repair process to run structural recovery.",
      "Download the repaired PDF if recovery succeeds.",
    ],
    limits:
      "Severely truncated files with missing object streams or password-protected PDFs cannot be repaired automatically.",
    faqs: [
      {
        question: "What kind of PDF damage can be repaired?",
        answer: "Broken cross-reference tables, missing EOF markers, and minor stream corruption can often be recovered.",
      },
      {
        question: "What happens if a PDF cannot be recovered?",
        answer: "The tool reports that the file is unrecoverable rather than returning an empty or broken download.",
      },
      {
        question: "Can it repair a password-protected PDF?",
        answer: "No. Unlock the PDF first if you have the password, then run Repair PDF.",
      },
    ],
    related: ["compress-pdf", "pdf-to-pdfa", "unlock-pdf"],
  },
  "ocr-pdf": {
    heading: "OCR PDF online",
    intro:
      "Make scanned PDFs searchable by running local Tesseract optical character recognition (OCR) on each page while preserving the original page appearance.",
    steps: [
      "Upload a scanned PDF document.",
      "Choose the document language, scan resolution (150 or 200 DPI), and pages to process.",
      "Run OCR and download the searchable PDF.",
    ],
    limits:
      "OCR accuracy depends on scan clarity and contrast. Handwritten notes or heavily skewed scans may have lower recognition accuracy.",
    faqs: [
      {
        question: "Does OCR change how my scanned pages look?",
        answer: "No. The original scanned page image is preserved with an invisible, selectable text layer aligned underneath.",
      },
      {
        question: "Which languages are supported?",
        answer: "English is always available, along with installed language packs such as Spanish, French, German, Italian, and Portuguese.",
      },
      {
        question: "Can I run OCR on specific pages only?",
        answer: "Yes. Enter a custom page range to OCR only the scanned pages in a mixed document.",
      },
    ],
    related: ["pdf-to-word", "pdf-to-excel", "compress-pdf"],
  },
  "protect-pdf": {
    heading: "Protect PDF with password",
    intro:
      "Secure a PDF with AES-256 encryption before sharing it. Set an open password and choose whether recipients can print, copy text, or modify the document.",
    steps: [
      "Upload one unencrypted PDF.",
      "Enter a strong open password and choose permission settings.",
      "Encrypt and download the protected PDF.",
    ],
    limits:
      "Passwords are never stored or logged. If you forget the password you set, the file cannot be recovered.",
    faqs: [
      {
        question: "What encryption standard is used?",
        answer: "Files are encrypted with AES-256 and verified before the download link is created.",
      },
      {
        question: "Are my passwords stored on the server?",
        answer: "No. Passwords are used only in memory during encryption and are never saved or logged.",
      },
      {
        question: "Can I restrict printing and copying?",
        answer: "Yes. Use the permission toggles to allow or restrict printing, text copying, and modifications.",
      },
    ],
    related: ["unlock-pdf", "sign-pdf", "watermark-pdf"],
  },
  "unlock-pdf": {
    heading: "Unlock PDF online",
    intro:
      "Remove password protection from a PDF when you already know the password and have authorization to save an unencrypted copy.",
    steps: [
      "Upload the password-protected PDF.",
      "Enter the current PDF password and confirm you are authorized to unlock it.",
      "Download the unlocked PDF.",
    ],
    limits:
      "This tool does not bypass, crack, or recover unknown passwords. You must provide the valid password.",
    faqs: [
      {
        question: "Can this tool unlock a PDF if I forgot the password?",
        answer: "No. Only PDFs where you supply the correct password can be unlocked.",
      },
      {
        question: "Is my password saved anywhere?",
        answer: "No. Your password is used once to decrypt the file and is never logged or stored.",
      },
      {
        question: "Will the unlocked PDF keep all pages and formatting?",
        answer: "Yes. All pages and content are preserved in an unencrypted copy.",
      },
    ],
    related: ["protect-pdf", "merge-pdf", "split-pdf"],
  },
  "sign-pdf": {
    heading: "Sign PDF online",
    intro:
      "Draw a signature on screen or upload a signature image, place and resize it on any page of your PDF, and download the signed document.",
    steps: [
      "Upload one PDF to preview its pages.",
      "Draw your signature or upload a PNG/JPG signature image.",
      "Place, move, and resize the signature on the page, then click Sign PDF.",
    ],
    limits:
      "Sign PDF accepts 1 PDF (up to 25 MB and 150 pages) plus 1 drawn or uploaded PNG/JPG signature image (up to 25 MB and 40 megapixels, within the 100 MB task limit, up to 50 placements). Signatures are visual images rather than cryptographic X.509 digital certificates.",
    faqs: [
      {
        question: "Is this a visual signature or a cryptographic digital signature?",
        answer: "It is a visual image signature stamped onto the PDF page, not a cryptographic certificate-based digital signature.",
      },
      {
        question: "Can I sign multiple pages?",
        answer: "Yes. Switch between pages in the preview and place your signature wherever needed.",
      },
      {
        question: "Can I upload a transparent PNG signature?",
        answer: "Yes. Both transparent PNGs and JPG images are supported, or you can draw directly on the pad.",
      },
    ],
    related: ["edit-pdf", "protect-pdf", "watermark-pdf"],
  },
};

export function getToolCopy(slug: string): ToolCopy | undefined {
  return toolContent[slug];
}
