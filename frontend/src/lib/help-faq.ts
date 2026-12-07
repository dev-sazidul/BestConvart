export const helpFaqs = [
  {
    question: "Are my files stored permanently on the server?",
    answer:
      "No. BestConvert does not keep user accounts or a document library. Uploaded originals, secondary watermark/signature/edit images, and temporary working files are deleted right after processing finishes, while finished outputs remain in an isolated job folder for about 1 hour before periodic cleanup deletes them. Production storage uses a persistent volume so unexpired downloads survive a routine container restart until their 1-hour expiry window ends.",
  },
  {
    question: "Which tools accept multiple files vs. one file at a time?",
    answer:
      "Merge PDF (2 to 20 PDFs), Compress PDF (1 to 20 PDFs), Rotate PDF (1 to 20 PDFs), and JPG to PDF (1 to 20 JPG/JPEG images) accept up to 20 primary files per task and 100 MB total. All other 18 tools process 1 primary document up to 25 MB, with Edit PDF (up to 19 PNG/JPG overlay images), Watermark PDF (1 PNG/JPG image), and Sign PDF (1 PNG/JPG signature) also sharing the 20-file and 100 MB task caps.",
  },
  {
    question: "Why didn't compression make my PDF smaller?",
    answer:
      "A PDF made mostly of vector text and subsetted fonts has very little redundant image data to shrink. BestConvert never returns a file larger than your original, and the result panel reports when the size stayed about the same.",
  },
  {
    question: "Which tools are available to use?",
    answer:
      "All 22 tools on bestconvert.site—Merge PDF, Split PDF, Compress PDF, Rotate PDF, PDF to JPG, JPG to PDF, PDF to Word, Word to PDF, PDF to Excel, Excel to PDF, PDF to PowerPoint, PowerPoint to PDF, HTML to PDF, PDF to PDF/A, Edit PDF, Watermark PDF, Page numbers, Repair PDF, OCR PDF, Protect PDF, Unlock PDF, and Sign PDF—are active and run on the server.",
  },
  {
    question: "Why was my file rejected even though it has a .pdf or .jpg extension?",
    answer:
      "The server checks binary file signatures rather than trusting filename extensions. Renaming a PNG or HEIC photo to .jpg, or uploading a truncated non-PDF file, will be rejected. JPG to PDF accepts genuine JPEG files only, and Office converters require genuine DOC/DOCX, XLS/XLSX, or PPT/PPTX files.",
  },
  {
    question: "Why can't PDF to Word or PDF to Excel read my scanned PDF?",
    answer:
      "Scanned PDFs contain flat page images rather than selectable text characters. Run OCR PDF first (at 150 or 200 DPI) to embed a searchable text layer before converting to Word or Excel.",
  },
  {
    question: "Can Unlock PDF remove a password I forgot?",
    answer:
      "No. Unlock PDF only removes encryption when you enter the valid known password and confirm you are authorized to unlock the document. Most other tools reject password-protected PDFs until you unlock them first.",
  },
  {
    question: "Is Sign PDF a cryptographic digital signature, or is PDF to PDF/A ISO-certified?",
    answer:
      "No. Sign PDF places a visual drawn or uploaded signature image onto pages rather than an X.509 cryptographic certificate, and PDF to PDF/A checks archive markers and output intents automatically rather than issuing formal ISO 19005 certification.",
  },
];
