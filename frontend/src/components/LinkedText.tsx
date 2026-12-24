import { splitLinks } from '@/lib/linkify';
import { openInSafari } from '@/lib/openInSafari';

/** Text whose web addresses open in a new tab, or in Safari from the iPhone Home Screen app. */
export function LinkedText({ text }: { text: string }) {
  return splitLinks(text).map(({ text: part, href }, i) =>
    href ? (
      <a
        key={i}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={openInSafari}
        className="text-primary-soft-foreground underline underline-offset-2 [overflow-wrap:anywhere] hover:no-underline"
      >
        {part}
      </a>
    ) : (
      part
    ),
  );
}
