interface JsonLdProps {
  data: unknown;
  /** CSP nonce forwarded from the request headers (see `src/proxy.ts`). */
  nonce?: string;
}

/** Safe inline JSON-LD block (`<` is escaped so the payload can never close the tag). */
export function JsonLd({ data, nonce }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      nonce={nonce}
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
