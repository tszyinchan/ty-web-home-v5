import { Injectable, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import DOMPurify from 'isomorphic-dompurify';
import { Marked } from 'marked';
import { SITE_URL } from '../../app.constants';

const ALLOWED_TAGS = [
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'em',
  'del',
  's',
  'code',
  'pre',
  'blockquote',
  'ul',
  'ol',
  'li',
  'a',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'img',
];

const ALLOWED_ATTR = ['href', 'title', 'target', 'rel', 'class', 'src', 'alt', 'width', 'height'];

// Allow http, https, mailto, root-relative paths (blocking // and /\), and hash fragments.
const ALLOWED_URI_REGEXP = /^(?:https?:|mailto:|\/(?![/\\])|#)/i;
const SAFE_CODE_LANG_CLASS = /^language-[a-z0-9-]+$/i;

const SITE_ORIGIN = new URL(SITE_URL).origin;

function isExternalHttpUrl(href: string): boolean {
  try {
    const parsed = new URL(href);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    return parsed.origin !== SITE_ORIGIN;
  } catch {
    return false;
  }
}

let sanitizerHookRegistered = false;

function ensureSanitizerHooks(): void {
  if (sanitizerHookRegistered) {
    return;
  }
  sanitizerHookRegistered = true;

  DOMPurify.addHook('afterSanitizeAttributes', (node) => {
    const tag = node.tagName;

    if (tag === 'A') {
      const href = node.getAttribute('href') ?? '';
      if (isExternalHttpUrl(href)) {
        node.setAttribute('target', '_blank');
        node.setAttribute('rel', 'noopener noreferrer');
      } else {
        node.removeAttribute('target');
        node.removeAttribute('rel');
      }
    }

    if (node.hasAttribute('class')) {
      if (tag === 'CODE') {
        const safeClasses = (node.getAttribute('class') ?? '')
          .split(/\s+/)
          .filter((cls) => SAFE_CODE_LANG_CLASS.test(cls));
        if (safeClasses.length > 0) {
          node.setAttribute('class', safeClasses.join(' '));
        } else {
          node.removeAttribute('class');
        }
      } else {
        node.removeAttribute('class');
      }
    }
  });
}

@Injectable({ providedIn: 'root' })
export class MarkdownService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly marked = new Marked({
    gfm: true,
    breaks: false,
    renderer: {
      heading({ tokens, depth }) {
        // Post title is rendered as <h1>, so shift Markdown headings to start at <h2>.
        const safeDepth = Math.min(Math.max(depth, 2), 6);
        const text = this.parser.parseInline(tokens);
        return `<h${safeDepth}>${text}</h${safeDepth}>\n`;
      },
    },
  });

  renderToSafeHtml(markdown: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.renderSanitizedHtml(markdown));
  }

  renderSanitizedHtml(markdown: string): string {
    if (!markdown.trim()) {
      return '';
    }

    ensureSanitizerHooks();
    const rawHtml = this.marked.parse(markdown, { async: false });
    return DOMPurify.sanitize(rawHtml, {
      ALLOWED_TAGS,
      ALLOWED_ATTR,
      ALLOWED_URI_REGEXP,
      ALLOW_DATA_ATTR: false,
      ALLOW_UNKNOWN_PROTOCOLS: false,
    });
  }
}
