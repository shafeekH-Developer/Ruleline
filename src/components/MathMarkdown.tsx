"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";
import "./markdown.css";

// Shows AI answers: Markdown (bold, lists, tables) plus maths written in LaTeX.
// Raw HTML is never rendered, and images are blocked, so an answer can't load
// anything from another website.
export default function MathMarkdown({
  children,
  lang,
}: {
  children: string;
  lang?: string;
}) {
  return (
    <div className="md-content" lang={lang}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        disallowedElements={["img"]}
        components={{
          a: ({ href, children: linkText }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {linkText}
            </a>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}