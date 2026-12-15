/*
 * For the store text pages. Gets a page's HTML (already cleaned to safe tags by the API when it was saved) ready to show:
 *  - every <h2> gets an id, and their texts become the "On this page" list;
 *  - tables are wrapped so a wide one scrolls sideways on a phone instead of stretching the page;
 *  - links inside the store ("/privacy") get the current language in front ("/ar/privacy").
 */
export type PageSection = { id: string; text: string }

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim()

export function preparePageHtml(html: string, locale: string): { html: string; sections: PageSection[] } {
  const sections: PageSection[] = []
  let out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (_m, _attrs, inner: string) => {
    const id = `section-${sections.length + 1}`
    sections.push({ id, text: stripTags(inner) })
    return `<h2 id="${id}">${inner}</h2>`
  })
  out = out.replace(/<table/g, '<div data-table><table').replace(/<\/table>/g, "</table></div>")
  out = out.replace(/href="\/(?!\/)(?!(?:ar|en)(?:\/|"))/g, `href="/${locale}/`)
  return { html: out, sections }
}
