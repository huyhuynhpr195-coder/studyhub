// Bộ phân tích Markdown thuần không chạm DOM theo SPEC F9, R8

import { lessonDocPath, parseLessonHash } from './route.js';

const FENCE_OPEN_RE = /^(\s{0,3})(`{3,})([^\s`]*)\s*$/;
const HR_RE = /^\s{0,3}(?:-{3,}|\*{3,}|_{3,})\s*$/;
const HEADING_RE = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const CHECKLIST_RE = /^\s{0,3}[-*]\s+\[([ xX])\]\s+(.*)$/;
const UL_RE = /^\s{0,3}[-*]\s+(.*)$/;
const OL_RE = /^\s{0,3}(\d+)\.\s+(.*)$/;
const SUB_ITEM_RE = /^\s{2,}(?:[-*]|\d+\.)\s+(.*)$/;
const QUOTE_RE = /^\s{0,3}>\s?(.*)$/;
const HTML_COMMENT_RE = /^\s*<!--.*-->\s*$/;

function pushText(tokens, chunk) {
  if (!chunk) { return; }
  const last = tokens[tokens.length - 1];
  if (last?.type === 'text') { last.text += chunk; } else { tokens.push({ type: 'text', text: chunk }); }
}

const plainFromTokens = (tokens) => tokens.map((t) => t.text ?? '').join('');

function findExactBackticks(src, from, tickLen) {
  for (let pos = from; pos < src.length;) {
    if (src[pos] !== '`') { pos += 1; continue; }
    let run = 0;
    while (src[pos + run] === '`') { run += 1; }
    if (run === tickLen) { return pos; }
    pos += run;
  }
  return -1;
}

function skipBacktickSpan(src, pos) {
  let run = 0;
  while (src[pos + run] === '`') { run += 1; }
  const close = findExactBackticks(src, pos + run, run);
  return close === -1 ? pos + run : close + run;
}

function findClosingStar(src, from, isDouble) {
  for (let pos = from; pos < src.length;) {
    if (src[pos] === '`') { pos = skipBacktickSpan(src, pos); continue; }
    if (isDouble && src.startsWith('**', pos)) { return pos; }
    if (!isDouble && src[pos] === '*' && src[pos + 1] !== '*' && src[pos - 1] !== '*') { return pos; }
    pos += 1;
  }
  return -1;
}

function resolveLinkTarget(rawHref) {
  const href = String(rawHref ?? '').trim();
  if (/^https?:\/\//i.test(href)) { return { type: 'link', href }; }
  if (href.startsWith('#/lesson/')) {
    const id = parseLessonHash(href);
    return lessonDocPath(id) ? { type: 'link', href: `#/lesson/${id}` } : null;
  }
  if (href.startsWith('#') && href.length > 1) { return { type: 'anchor', target: href.slice(1) }; }
  if (/\.md(?:#.*)?$/i.test(href)) {
    const m = href.match(/^(?:\.\/)?([0-9A-D.]+)\.md$/);
    return m && lessonDocPath(m[1]) ? { type: 'link', href: `#/lesson/${m[1]}` } : null;
  }
  return href.startsWith('./') && !href.includes('..') ? { type: 'link', href } : null;
}

function tryReadLink(src, start) {
  let pos = start + 1;
  while (pos < src.length && src[pos] !== ']') {
    pos = src[pos] === '`' ? skipBacktickSpan(src, pos) : pos + 1;
  }
  if (src[pos] !== ']' || src[pos + 1] !== '(') { return null; }
  let depth = 1;
  let end = pos + 2;
  while (end < src.length && depth > 0) {
    if (src[end] === '(') { depth += 1; } else if (src[end] === ')') { depth -= 1; }
    if (depth > 0) { end += 1; }
  }
  return depth === 0 ? { end: end + 1, label: src.slice(start + 1, pos), rawHref: src.slice(pos + 2, end) } : null;
}

function appendLinkTokens(tokens, hit) {
  const resolved = resolveLinkTarget(hit.rawHref);
  const children = parseInline(hit.label);
  if (!resolved) {
    for (const c of children) { if (c.type === 'text') { pushText(tokens, c.text); } else { tokens.push(c); } }
    return;
  }
  const base = { text: plainFromTokens(children), children };
  tokens.push(resolved.type === 'anchor' ? { type: 'anchor', target: resolved.target, ...base } : { type: 'link', href: resolved.href, ...base });
}

function readInlineCode(src, i, tokens) {
  let tickLen = 0;
  while (src[i + tickLen] === '`') { tickLen += 1; }
  const close = findExactBackticks(src, i + tickLen, tickLen);
  if (close === -1) { pushText(tokens, src.slice(i, i + tickLen)); return i + tickLen; }
  let code = src.slice(i + tickLen, close);
  if (code.length >= 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim()) { code = code.slice(1, -1); }
  tokens.push({ type: 'code', text: code });
  return close + tickLen;
}

/**
 * Phân tích cú pháp inline Markdown (code, đậm, nghiêng, liên kết an toàn) thành mảng token.
 *
 * @param {string} text - Chuỗi văn bản một dòng hoặc một đoạn cần phân tích.
 * @returns {Array<object>} Danh sách token inline đã làm sạch liên kết.
 */
export function parseInline(text) {
  const src = String(text ?? '');
  const tokens = [];
  for (let i = 0; i < src.length;) {
    if (src[i] === '`') {
      i = readInlineCode(src, i, tokens);
    } else if (src[i] === '[' && tryReadLink(src, i)) {
      const hit = tryReadLink(src, i);
      appendLinkTokens(tokens, hit); i = hit.end;
    } else if (src.startsWith('**', i) && findClosingStar(src, i + 2, true) > i + 2) {
      const close = findClosingStar(src, i + 2, true);
      const children = parseInline(src.slice(i + 2, close));
      tokens.push({ type: 'bold', text: plainFromTokens(children), children }); i = close + 2;
    } else if (src[i] === '*' && src[i + 1] !== '*' && src[i + 1] !== ' ' && findClosingStar(src, i + 1, false) > i + 1) {
      const close = findClosingStar(src, i + 1, false);
      const children = parseInline(src.slice(i + 1, close));
      tokens.push({ type: 'italic', text: plainFromTokens(children), children }); i = close + 1;
    } else {
      pushText(tokens, src[i]); i += 1;
    }
  }
  return tokens;
}

function slugifyHeading(text, usedIds) {
  const base = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd')
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'muc';
  const count = (usedIds.get(base) ?? 0) + 1;
  usedIds.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

function splitTableRow(line) {
  let s = line.trim();
  if (s.startsWith('|')) { s = s.slice(1); }
  if (s.endsWith('|') && !s.endsWith('\\|')) { s = s.slice(0, -1); }
  const cells = [];
  let buf = '';
  for (let k = 0; k < s.length; k += 1) {
    if (s[k] === '\\' && s[k + 1] === '|') { buf += '|'; k += 1; }
    else if (s[k] === '|') { cells.push(buf.trim()); buf = ''; }
    else { buf += s[k]; }
  }
  cells.push(buf.trim());
  return cells;
}

const isTableDelimiter = (line) => Boolean(line?.includes('|'))
  && splitTableRow(line).every((c) => /^:?-{3,}:?$/.test(c));

function readTableBlock(lines, start) {
  const makeCell = (raw) => { const inlines = parseInline(raw); return { text: plainFromTokens(inlines), inlines }; };
  const headers = splitTableRow(lines[start]).map(makeCell);
  const colCount = headers.length;
  const rows = [];
  let i = start + 2;
  while (i < lines.length && lines[i].trim() && lines[i].includes('|') && !FENCE_OPEN_RE.test(lines[i])) {
    const rawCells = splitTableRow(lines[i]).slice(0, colCount);
    while (rawCells.length < colCount) { rawCells.push(''); }
    rows.push(rawCells.map(makeCell)); i += 1;
  }
  return { block: { type: 'table', headers, rows }, nextIndex: i };
}

function readCodeBlock(lines, start, openMatch) {
  const closeRe = new RegExp(`^\\s{0,3}\`{${openMatch[2].length},}\\s*$`);
  const stripRe = openMatch[1].length > 0 ? new RegExp(`^ {0,${openMatch[1].length}}`) : null;
  const body = [];
  let i = start + 1;
  while (i < lines.length && !closeRe.test(lines[i])) {
    body.push(stripRe ? lines[i].replace(stripRe, '') : lines[i]); i += 1;
  }
  return { block: { type: 'code', lang: openMatch[3], code: body.join('\n') }, nextIndex: i + 1 };
}

function readChecklistBlock(lines, start) {
  const items = [];
  let i = start;
  while (i < lines.length && CHECKLIST_RE.test(lines[i])) {
    const m = lines[i].match(CHECKLIST_RE);
    const text = m[2].trim();
    items.push({ checked: m[1].toLowerCase() === 'x', text, inlines: parseInline(text) }); i += 1;
  }
  return { block: { type: 'checklist', items }, nextIndex: i };
}

function readListBlock(lines, start, ordered) {
  const mainRe = ordered ? OL_RE : UL_RE;
  const startNum = ordered ? Number(lines[start].match(OL_RE)[1]) : 1;
  const items = [];
  let i = start;
  while (i < lines.length && !FENCE_OPEN_RE.test(lines[i]) && !CHECKLIST_RE.test(lines[i])) {
    const m = lines[i].match(mainRe);
    if (m) {
      const raw = (ordered ? m[2] : m[1]).trim();
      items.push({ text: raw, inlines: parseInline(raw), subItems: [] }); i += 1;
    } else if (items.length > 0 && SUB_ITEM_RE.test(lines[i])) {
      const subRaw = lines[i].match(SUB_ITEM_RE)[1].trim();
      items[items.length - 1].subItems.push({ text: subRaw, inlines: parseInline(subRaw) }); i += 1;
    } else { break; }
  }
  return { block: ordered ? { type: 'ol', start: startNum, items } : { type: 'ul', items }, nextIndex: i };
}

function isBlockStart(lines, i) {
  const line = lines[i];
  return !line.trim() || HTML_COMMENT_RE.test(line) || FENCE_OPEN_RE.test(line)
    || HR_RE.test(line) || HEADING_RE.test(line) || CHECKLIST_RE.test(line)
    || QUOTE_RE.test(line) || UL_RE.test(line) || OL_RE.test(line)
    || (line.includes('|') && i + 1 < lines.length && isTableDelimiter(lines[i + 1]));
}

function readQuoteOrParagraph(lines, start) {
  if (QUOTE_RE.test(lines[start])) {
    const qLines = [];
    let i = start;
    while (i < lines.length && QUOTE_RE.test(lines[i])) { qLines.push(lines[i].match(QUOTE_RE)[1]); i += 1; }
    return { block: { type: 'blockquote', inlines: parseInline(qLines.map((s) => s.trim()).filter(Boolean).join(' ')) }, nextIndex: i };
  }
  const pLines = [];
  let i = start;
  while (i < lines.length && !(pLines.length > 0 && isBlockStart(lines, i))) { pLines.push(lines[i].trim()); i += 1; }
  const pText = pLines.join(' ');
  return { block: { type: 'paragraph', text: pText, inlines: parseInline(pText) }, nextIndex: i };
}

/**
 * Phân tích toàn bộ tài liệu Markdown thành danh sách khối cấu trúc và mục lục tiêu đề cấp 2.
 *
 * @param {string} mdText - Nội dung văn bản Markdown gốc.
 * @returns {{ blocks: Array<object>, toc: Array<{ id: string, text: string }> }} Các khối và mục lục.
 */
export function parseMarkdown(mdText) {
  const lines = String(mdText ?? '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  const toc = [];
  const usedIds = new Map();
  for (let i = 0; i < lines.length;) {
    const line = lines[i];
    if (!line.trim() || HTML_COMMENT_RE.test(line)) { i += 1; continue; }
    const fence = line.match(FENCE_OPEN_RE);
    const heading = !fence ? line.match(HEADING_RE) : null;
    if (fence) {
      const res = readCodeBlock(lines, i, fence); blocks.push(res.block); i = res.nextIndex;
    } else if (HR_RE.test(line)) {
      blocks.push({ type: 'hr' }); i += 1;
    } else if (heading) {
      const inlines = parseInline(heading[2].trim());
      const text = plainFromTokens(inlines);
      const id = slugifyHeading(text, usedIds);
      blocks.push({ type: 'heading', level: heading[1].length, id, text, inlines });
      if (heading[1].length === 2) { toc.push({ id, text }); }
      i += 1;
    } else if (line.includes('|') && i + 1 < lines.length && isTableDelimiter(lines[i + 1])) {
      const res = readTableBlock(lines, i); blocks.push(res.block); i = res.nextIndex;
    } else if (CHECKLIST_RE.test(line)) {
      const res = readChecklistBlock(lines, i); blocks.push(res.block); i = res.nextIndex;
    } else if (UL_RE.test(line) || OL_RE.test(line)) {
      const res = readListBlock(lines, i, OL_RE.test(line)); blocks.push(res.block); i = res.nextIndex;
    } else {
      const res = readQuoteOrParagraph(lines, i); blocks.push(res.block); i = res.nextIndex;
    }
  }
  return { blocks, toc };
}
