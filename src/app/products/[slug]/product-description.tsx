import sanitizeHtml from "sanitize-html";

export function ProductDescription({ value }: { value: string }) {
  // Keep legacy plain text readable while rendering the editor's saved HTML.
  const html = /<\/?[a-z][\s\S]*>/i.test(value)
    ? sanitizeHtml(value, {
        allowedTags: [...sanitizeHtml.defaults.allowedTags, "img", "h2", "h3", "h4", "span"],
        allowedAttributes: {
          a: ["href", "title"], img: ["src", "alt", "title"],
          td: ["colspan", "rowspan"], th: ["colspan", "rowspan"], span: ["style"],
        },
        allowedStyles: { span: { "font-weight": [/^(300|400|700)$/] } },
        allowedSchemes: ["http", "https", "mailto"],
        allowedSchemesByTag: { img: ["http", "https"] },
        allowProtocolRelative: false,
      })
    : sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} }).replace(/\n/g, "<br>");
  return <div className="catalog-description catalog-rich-text" dangerouslySetInnerHTML={{ __html: html }} />;
}
