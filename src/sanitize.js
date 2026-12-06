const BLOCKED_TAGS = new Set([
  'SCRIPT',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'APPLET',
  'LINK',
  'STYLE',
  'META',
  'BASE',
  'FORM'
]);

const URL_ATTRS = new Set(['href', 'src', 'xlink:href', 'action', 'formaction', 'poster']);

function isUnsafeUrl(value) {
  const normalized = String(value).replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
  return (
    normalized.startsWith('javascript:') ||
    normalized.startsWith('vbscript:') ||
    normalized.startsWith('data:text/html')
  );
}

/**
 * Sanitize untrusted HTML content before injecting into a node's display container.
 * Uses native DOM <template> parsing in browsers and falls back to regex stripping in non-DOM environments.
 * @param {string} html
 * @returns {string}
 */
export function sanitizeHTML(html) {
  if (html == null) return '';
  const input = String(html);
  if (!input) return '';

  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const template = document.createElement('template');
    if (template && template.content) {
      template.innerHTML = input;
      sanitizeNodeTree(template.content);
      return template.innerHTML;
    }
  }

  // Fallback for non-DOM environments
  return input
    .replace(/<(script|iframe|object|embed|applet|style|link|meta|base|form)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|applet|style|link|meta|base|form)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src|action|formaction)\s*=\s*(["'])\s*(?:javascript|vbscript|data:text\/html):[^"']*\2/gi, '');
}

function sanitizeNodeTree(root) {
  const children = Array.from(root.childNodes || []);
  for (const child of children) {
    if (child.nodeType === 1) {
      const tagName = (child.tagName || '').toUpperCase();
      if (BLOCKED_TAGS.has(tagName)) {
        child.remove();
        continue;
      }

      const attrs = Array.from(child.attributes || []);
      for (const attr of attrs) {
        const name = attr.name.toLowerCase();
        if (name.startsWith('on') || name === 'srcdoc') {
          child.removeAttribute(attr.name);
        } else if (URL_ATTRS.has(name) && isUnsafeUrl(attr.value)) {
          child.removeAttribute(attr.name);
        }
      }

      sanitizeNodeTree(child);
    }
  }
}
