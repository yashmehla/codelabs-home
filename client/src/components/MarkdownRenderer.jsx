import React, { useState } from 'react';
import { sanitizeUrl } from '../utils/safeUrl';

/**
 * Token definitions for inline Markdown and link parsing.
 * Order is strictly prioritized:
 * 1. HTML <a> tags: <a href="...">...</a>
 * 2. Markdown Images: ![alt](url)
 * 3. Markdown Links: [text](url)
 * 4. Angle Bracket Autolinks: <https://...> or <mailto:...>
 * 5. Raw URL Autolinks: https://... or http://... or www....
 * 6. Inline Code: `code`
 * 7. Bold + Italic: ***text*** or ___text___
 * 8. Bold: **text** or __text__
 * 9. Italic: *text* or _text_
 * 10. Strikethrough: ~~text~~
 */
const inlineTokens = [
  // 1. Raw HTML Link: <a ... href="..." ...>text</a>
  {
    type: 'html-link',
    regex: /^<a\s+[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i,
    render: (match, key) => {
      const href = sanitizeUrl(match[1], { allowMailto: true, allowRelative: true });
      const innerText = match[2];
      if (!href) return <span key={key}>{renderInlineMarkdown(innerText)}</span>;
      const isExternal = href.startsWith('http://') || href.startsWith('https://');
      return (
        <a
          key={key}
          href={href}
          target={isExternal ? '_blank' : '_self'}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="markdown-link"
        >
          {renderInlineMarkdown(innerText)}
        </a>
      );
    }
  },

  // 2. Markdown Image: ![alt](url)
  {
    type: 'image',
    regex: /^!\[(.*?)\]\((.*?)\)/,
    render: (match, key) => {
      const alt = match[1];
      let url = match[2].trim();
      // Strip optional title: e.g. "title" or 'title'
      url = sanitizeUrl(url.replace(/\s+["'][^"']*["']$/, ''), { allowMailto: false, allowRelative: true });
      if (!url) return alt ? <span key={key}>{alt}</span> : null;
      return (
        <span key={key} className="markdown-inline-img-wrap">
          <img src={url} alt={alt || 'Article image'} className="markdown-img" />
          {alt && <span className="markdown-img-caption">{alt}</span>}
        </span>
      );
    }
  },

  // 3. Markdown Link: [text](url) or [text](url "title")
  {
    type: 'link',
    regex: /^\[([^[\]]*)\]\((.*?)\)/,
    render: (match, key) => {
      const label = match[1];
      let url = match[2].trim();
      // Strip optional title: e.g. "title" or 'title'
      url = sanitizeUrl(url.replace(/\s+["'][^"']*["']$/, ''), { allowMailto: true, allowRelative: true });
      if (!url) return <span key={key}>{label ? renderInlineMarkdown(label) : ''}</span>;
      const isExternal = url.startsWith('http://') || url.startsWith('https://');
      return (
        <a
          key={key}
          href={url}
          target={isExternal ? '_blank' : '_self'}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="markdown-link"
        >
          {label ? renderInlineMarkdown(label) : url}
        </a>
      );
    }
  },

  // 4. Angle Bracket Autolink: <https://example.com> or <mailto:test@example.com>
  {
    type: 'autolink-angle',
    regex: /^<(https?:\/\/[^\s>]+|mailto:[^\s>]+)>/i,
    render: (match, key) => {
      const url = match[1];
      const isExternal = url.startsWith('http');
      return (
        <a
          key={key}
          href={url}
          target={isExternal ? '_blank' : '_self'}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="markdown-link"
        >
          {url}
        </a>
      );
    }
  },

  // 5. Bare URL Autolink: https://... or http://... or www....
  {
    type: 'autolink-bare',
    regex: /^((?:https?:\/\/|www\.)[^\s<>()]+(?:\([^\s<>()]+\)|[^\s`!()\[\]{};:'".,<>?«»“”‘’]))/i,
    render: (match, key) => {
      const rawUrl = match[1];
      const href = rawUrl.startsWith('www.') ? `https://${rawUrl}` : rawUrl;
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="markdown-link"
        >
          {rawUrl}
        </a>
      );
    }
  },

  // 6. Inline Code: `code`
  {
    type: 'code',
    regex: /^`([^`]+)`/,
    render: (match, key) => (
      <code key={key} className="markdown-inline-code">
        {match[1]}
      </code>
    )
  },

  // 7. Bold + Italic: ***text*** or ___text___
  {
    type: 'bold-italic',
    regex: /^(\*\*\*|___)([\s\S]+?)\1/,
    render: (match, key) => (
      <strong key={key}>
        <em>{renderInlineMarkdown(match[2])}</em>
      </strong>
    )
  },

  // 8. Bold: **text** or __text__
  {
    type: 'bold',
    regex: /^(\*\*|__)([\s\S]+?)\1/,
    render: (match, key) => (
      <strong key={key}>{renderInlineMarkdown(match[2])}</strong>
    )
  },

  // 9. Italic: *text* or _text_
  {
    type: 'italic',
    regex: /^(\*|_)([\s\S]+?)\1/,
    render: (match, key) => (
      <em key={key}>{renderInlineMarkdown(match[2])}</em>
    )
  },

  // 10. Strikethrough: ~~text~~
  {
    type: 'strikethrough',
    regex: /^~~([\s\S]+?)~~/,
    render: (match, key) => (
      <del key={key}>{renderInlineMarkdown(match[1])}</del>
    )
  }
];

/**
 * Parses inline text using an iterative token scanner to ensure
 * all links, formatting, code, and images are accurately converted into React elements.
 */
export const renderInlineMarkdown = (text) => {
  if (!text || typeof text !== 'string') return text || null;

  const result = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    let matched = false;

    // Test token patterns against the start of remaining string
    for (const token of inlineTokens) {
      const match = remaining.match(token.regex);
      if (match) {
        result.push(token.render(match, keyIndex++));
        remaining = remaining.slice(match[0].length);
        matched = true;
        break;
      }
    }

    if (!matched) {
      // Find the next potential token trigger character
      const nextSpecial = remaining.search(/([\[!<`*_~]|https?:\/\/|www\.)/i);
      if (nextSpecial === -1) {
        result.push(remaining);
        break;
      } else if (nextSpecial === 0) {
        // Special character did not match a full pattern, consume 1 character as plain text
        result.push(remaining[0]);
        remaining = remaining.slice(1);
      } else {
        // Push preceding plain text
        result.push(remaining.slice(0, nextSpecial));
        remaining = remaining.slice(nextSpecial);
      }
    }
  }

  return result.length === 1 ? result[0] : result;
};

/**
 * Code Block Component with language badge and Copy Code button
 */
const CodeBlock = ({ language, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="markdown-code-block">
      <div className="markdown-code-header">
        <span className="markdown-code-lang">{language || 'code'}</span>
        <button type="button" onClick={handleCopy} className="markdown-code-copy-btn">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="markdown-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

/**
 * Full-featured Markdown Renderer Component
 */
const MarkdownRenderer = ({ content, className = '' }) => {
  if (!content) return null;

  // Clean and normalize line endings & common HTML wrappers
  let cleaned = String(content).replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  // If content contains standard HTML block tags, convert them gracefully to Markdown equivalents
  cleaned = cleaned
    .replace(/<p\b[^>]*>/gi, '')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<h1\b[^>]*>(.*?)<\/h1>/gi, '# $1\n\n')
    .replace(/<h2\b[^>]*>(.*?)<\/h2>/gi, '## $1\n\n')
    .replace(/<h3\b[^>]*>(.*?)<\/h3>/gi, '### $1\n\n')
    .replace(/<h4\b[^>]*>(.*?)<\/h4>/gi, '#### $1\n\n')
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, q) => `> ${q.trim()}\n\n`)
    .replace(/<hr\s*\/?>/gi, '\n---\n')
    .replace(/<li\b[^>]*>(.*?)<\/li>/gi, '- $1\n')
    .replace(/<\/?(ul|ol|div|span|section|article)\b[^>]*>/gi, '');

  const lines = cleaned.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // 1. Code block ```
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      blocks.push({
        type: 'codeblock',
        language: language || 'code',
        code: codeLines.join('\n')
      });
      continue;
    }

    // 2. Empty line spacer
    if (trimmed === '') {
      i++;
      continue;
    }

    // 3. Horizontal Rule
    if (/^(\-{3,}|\*{3,}|\_{3,})$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // 4. Headings (#, ##, ###, ####, #####, ######)
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        text: headingMatch[2].trim()
      });
      i++;
      continue;
    }

    // 5. Blockquote (> ...)
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (
        i < lines.length &&
        (lines[i].trim().startsWith('>') ||
          (lines[i].trim() !== '' &&
            quoteLines.length > 0 &&
            !lines[i].trim().startsWith('#') &&
            !lines[i].trim().startsWith('- ') &&
            !lines[i].trim().startsWith('* ') &&
            !lines[i].trim().startsWith('```')))
      ) {
        const qLine = lines[i].trim();
        if (qLine.startsWith('>')) {
          quoteLines.push(qLine.replace(/^>\s?/, ''));
        } else {
          quoteLines.push(qLine);
        }
        i++;
      }
      blocks.push({
        type: 'blockquote',
        text: quoteLines.join('\n')
      });
      continue;
    }

    // 6. Markdown Tables (| col 1 | col 2 |)
    if (
      trimmed.startsWith('|') &&
      trimmed.endsWith('|') &&
      lines[i + 1] &&
      lines[i + 1].trim().startsWith('|') &&
      lines[i + 1].includes('---')
    ) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }

      const parseCells = (rowStr) => {
        return rowStr
          .slice(1, -1)
          .split('|')
          .map((cell) => cell.trim());
      };

      const header = parseCells(tableLines[0]);
      const rows = tableLines.slice(2).map(parseCells);

      blocks.push({
        type: 'table',
        header,
        rows
      });
      continue;
    }

    // 7. Unordered Lists (- , * , + )
    if (/^[\-\*\+]\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^[\-\*\+]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[\-\*\+]\s+/, ''));
        i++;
      }
      blocks.push({
        type: 'ul',
        items
      });
      continue;
    }

    // 8. Ordered Lists (1. 2. 3.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const items = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        const itemLine = lines[i].trim();
        const match = itemLine.match(/^(\d+)\.\s+(.*)$/);
        if (match) {
          items.push({ number: match[1], text: match[2] });
        } else {
          items.push({ number: '', text: itemLine });
        }
        i++;
      }
      blocks.push({
        type: 'ol',
        items
      });
      continue;
    }

    // 9. Standard Paragraph (collect consecutive lines until blank line or another block)
    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !/^[\-\*\+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(\-{3,}|\*{3,}|\_{3,})$/.test(lines[i].trim()) &&
      !(lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|'))
    ) {
      paraLines.push(lines[i]);
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push({
        type: 'paragraph',
        text: paraLines.join('\n')
      });
    }
  }

  return (
    <div className={`markdown-rendered-content ${className}`}>
      {blocks.map((block, idx) => {
        switch (block.type) {
          case 'heading': {
            const HeadingTag = `h${block.level}`;
            const headingClasses = {
              1: 'markdown-h1',
              2: 'markdown-h2',
              3: 'markdown-h3',
              4: 'markdown-h4',
              5: 'markdown-h5',
              6: 'markdown-h6'
            };
            return (
              <HeadingTag key={idx} className={headingClasses[block.level] || 'markdown-h2'}>
                {renderInlineMarkdown(block.text)}
              </HeadingTag>
            );
          }

          case 'paragraph':
            return (
              <p key={idx} className="markdown-p">
                {renderInlineMarkdown(block.text)}
              </p>
            );

          case 'blockquote':
            return (
              <blockquote key={idx} className="markdown-blockquote">
                {renderInlineMarkdown(block.text)}
              </blockquote>
            );

          case 'codeblock':
            return <CodeBlock key={idx} language={block.language} code={block.code} />;

          case 'ul':
            return (
              <ul key={idx} className="markdown-ul">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="markdown-li">
                    {renderInlineMarkdown(item)}
                  </li>
                ))}
              </ul>
            );

          case 'ol':
            return (
              <ol key={idx} className="markdown-ol">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="markdown-li-ol">
                    <span className="markdown-ol-number">{item.number}.</span>
                    <span className="markdown-ol-text">{renderInlineMarkdown(item.text)}</span>
                  </li>
                ))}
              </ol>
            );

          case 'table':
            return (
              <div key={idx} className="markdown-table-wrap">
                <table className="markdown-table">
                  <thead>
                    <tr>
                      {block.header.map((col, colIdx) => (
                        <th key={colIdx}>{renderInlineMarkdown(col)}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {block.rows.map((row, rowIdx) => (
                      <tr key={rowIdx}>
                        {row.map((cell, cellIdx) => (
                          <td key={cellIdx}>{renderInlineMarkdown(cell)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case 'hr':
            return <hr key={idx} className="markdown-hr" />;

          default:
            return null;
        }
      })}
    </div>
  );
};

export default MarkdownRenderer;
