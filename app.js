window.extractPdf = async function extractPdf(file) {
  if (!file || (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf"))) {
    throw new Error("Please select a valid PDF file.");
  }
  if (!window.pdfjsLib) {
    throw new Error("PDF reader library failed to load.");
  }

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const maxPages = Math.min(pdf.numPages, 25);

  let fullText = "";
  for (let p = 1; p <= maxPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();
    const pageText = content.items.map(item => item.str).join(" ").replace(/\s+/g, " ").trim();
    if (pageText) {
      fullText += (fullText ? "\n\n" : "") + pageText;
    }
  }

  fullText = fullText.trim();
  if (!fullText) {
    throw new Error("No selectable text found in PDF (it may be a scanned image).");
  }

  const maxChars = 12000;
  const truncated = fullText.length > maxChars;
  if (truncated) {
    fullText = fullText.slice(0, maxChars);
  }

  const wordCount = fullText.trim().split(/\s+/).length;
  return {
    text: fullText,
    pages: pdf.numPages,
    words: wordCount,
    truncated
  };
};
