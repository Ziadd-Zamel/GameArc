/**
 * Writes structured data (schema.org JSON-LD) into the page for search engines.
 * `<`, `>` and `&` are escaped so a text from the dashboard like `</script><script>…` can never close the tag
 * (JSON.stringify keeps those characters as they are).
 */
function escapeForScript(json: string) {
  return json
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: escapeForScript(JSON.stringify(data)) }}
    />
  );
}
