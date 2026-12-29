// Pulls the text out of a PDF. `base` is where pdf.js lives: a CDN on the website, a local folder in the extension.
export async function pdfText(data, base, step = () => {}) {
  let lib; try { lib = await import(base + "legacy/build/pdf.min.mjs"); } catch { throw new Error("The PDF reader didn't load. Check your connection, or copy the text out of the PDF and paste it."); }
  lib.GlobalWorkerOptions.workerSrc = base + "legacy/build/pdf.worker.min.mjs";
  let doc; try { doc = await lib.getDocument({ data, cMapUrl: base + "cmaps/", cMapPacked: true, standardFontDataUrl: base + "standard_fonts/", isEvalSupported: false }).promise; }
  catch (e) { throw new Error(e.name === "PasswordException" ? "This PDF is locked with a password. Save an unlocked copy and open that." : e.name === "InvalidPDFException" ? "That file isn't a PDF I can read." : e.message); }
  const pages = Math.min(doc.numPages, 80), out = [];
  for (let i = 1; i <= pages; i++) { step(i, pages); const c = await (await doc.getPage(i)).getTextContent(); out.push(c.items.map(x => x.str + (x.hasEOL ? "\n" : "")).join("")); }
  const t = out.join("\n"); if (t.replace(/\s/g, "").length < 20 * pages && !/[ぁ-ヿ一-鿿]/.test(t)) throw new Error("This PDF is made of pictures, so there's no text to read. A PDF where you can select the words will work.");
  return t;
}
