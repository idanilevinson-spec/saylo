import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { createElement, type ReactNode } from "react";
import SpeakLine from "@/components/SpeakLine";

interface GrammarLessonContentProps {
  bodyMd: string;
}

interface HastNode {
  type: string;
  value?: string;
  children?: HastNode[];
}

function textOf(node: HastNode | undefined): string {
  if (!node) return "";
  if (node.type === "text") return node.value ?? "";
  return (node.children ?? []).map(textOf).join("");
}

const HEBREW = /[\u0590-\u05FF]/;
const LATIN = /[A-Za-z]/;

// Which way a line of lesson prose runs, decided per line from its text.
// The CSS default (unicode-bidi: plaintext) goes by the first letter, which
// breaks the most common lesson line: an English term followed by its
// Hebrew explanation ("I am: עם "אני" (לרוב מתקצר ל-I'm)") gets laid out
// left to right and its Hebrew and brackets come out scrambled. So:
//  - no Hebrew at all: an English example, left to right;
//  - opens with a full English sentence and then a Hebrew gloss
//    ("I wish I had studied harder. (לא למדתי מספיק)"): left to right;
//  - anything else with Hebrew in it is explanation: right to left.
// A right-to-left line that ends inside English ("...: Do you have any
// milk?") gets an invisible left-to-right mark at its end so the closing
// punctuation stays with the English sentence instead of jumping to the
// far side of it. Checked against every published lesson line.
const SENTENCE_END = /[A-Za-z0-9'\u2019"\u201D)][.?!]/;
const STRONG = /[A-Za-z\u0590-\u05FF]/g;

export function lessonLineDir(text: string): { dir?: "rtl" | "ltr"; endMark: boolean } {
  const t = text.trim();
  if (!HEBREW.test(t)) return { dir: LATIN.test(t) ? "ltr" : undefined, endMark: false };
  const lead = t.slice(0, t.search(HEBREW));
  if (LATIN.test(lead) && SENTENCE_END.test(lead)) return { dir: "ltr", endMark: false };
  const lastStrong = t.match(STRONG)?.pop() ?? "";
  return { dir: "rtl", endMark: LATIN.test(lastStrong) && /[^\sA-Za-z0-9]$/.test(t) };
}

// The English to read aloud from a lesson line, or null. Only a line that
// is all English (an example), or opens with a full English sentence before
// a Hebrew gloss: a Hebrew line is explanation, and its English is often a
// "לא נכון" sentence that must not be heard as a model.
export function speakableEnglish(text: string): string | null {
  const t = text.trim();
  if (!LATIN.test(t)) return null;
  if (!HEBREW.test(t)) return t;
  const lead = t.slice(0, t.search(HEBREW));
  if (LATIN.test(lead) && SENTENCE_END.test(lead)) return lead.replace(/[\s(]+$/, "").trim();
  return null;
}

// An explicit direction must also switch off the CSS `plaintext`, which
// otherwise ignores dir and goes by the first letter again.
function directed(tag: "p" | "td" | "th") {
  function Directed({ node, children }: { node?: unknown; children?: ReactNode }) {
    const text = textOf(node as HastNode);
    const { dir, endMark } = lessonLineDir(text);
    if (!dir) return createElement(tag, null, children);
    // Table cells stay as they are: a button in every cell is noise.
    const say = tag === "p" ? speakableEnglish(text) : null;
    return createElement(
      tag,
      { dir, lang: dir === "ltr" ? "en" : undefined, style: { unicodeBidi: "isolate" } },
      children,
      endMark ? "\u200E" : null,
      say ? createElement(SpeakLine, { text: say }) : null
    );
  }
  return Directed;
}

// A list item keeps the list's own (Hebrew) direction, so every bullet sits
// on the same side; the line's direction goes on its text instead. With
// dir on the <li>, an English example's bullet jumped to the left while
// the Hebrew-explained line under it kept it on the right, and a list read
// as two lists.
function ListItem({ node, children }: { node?: unknown; children?: ReactNode }) {
  const text = textOf(node as HastNode);
  const { dir, endMark } = lessonLineDir(text);
  if (!dir) return <li>{children}</li>;
  const say = speakableEnglish(text);
  return (
    <li style={{ unicodeBidi: "isolate" }}>
      <span dir={dir} lang={dir === "ltr" ? "en" : undefined} style={{ unicodeBidi: "isolate" }}>
        {children}
        {endMark ? "\u200E" : null}
        {say && <SpeakLine text={say} />}
      </span>
    </li>
  );
}

const COMPONENTS: Components = {
  p: directed("p"),
  li: ListItem,
  td: directed("td"),
  th: directed("th"),
};

// Lesson prose mixes Hebrew explanation with English examples; every line
// gets the direction of what it actually is (lessonLineDir above).
export default function GrammarLessonContent({ bodyMd }: GrammarLessonContentProps) {
  return (
    <div className="lesson prose prose-neutral max-w-none" style={{ unicodeBidi: "plaintext" }}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {bodyMd}
      </ReactMarkdown>
    </div>
  );
}
