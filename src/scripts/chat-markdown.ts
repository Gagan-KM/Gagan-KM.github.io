import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import sql from "highlight.js/lib/languages/sql";
import typescript from "highlight.js/lib/languages/typescript";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";
import { Marked } from "marked";

hljs.registerLanguage("bash", bash);
hljs.registerLanguage("css", css);
hljs.registerLanguage("javascript", javascript);
hljs.registerLanguage("json", json);
hljs.registerLanguage("python", python);
hljs.registerLanguage("sql", sql);
hljs.registerLanguage("typescript", typescript);
hljs.registerLanguage("xml", xml);
hljs.registerLanguage("yaml", yaml);

const languageAliases: Record<string, string> = {
  bash: "bash",
  css: "css",
  html: "xml",
  javascript: "javascript",
  js: "javascript",
  json: "json",
  py: "python",
  python: "python",
  sh: "bash",
  shell: "bash",
  sql: "sql",
  ts: "typescript",
  typescript: "typescript",
  xml: "xml",
  yml: "yaml",
  yaml: "yaml",
};

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const markdownParser = new Marked({
  async: false,
  gfm: true,
  renderer: {
    code({ text, lang }) {
      const label = lang?.trim().toLowerCase().split(/\s+/, 1)[0] ?? "";
      const language = languageAliases[label];
      const code = language
        ? hljs.highlight(text, { language }).value
        : escapeHtml(text);
      const languageClass = language ? ` language-${language}` : "";
      return `<pre><code class="hljs${languageClass}">${code}</code></pre>`;
    },
  },
});

export const renderMarkdown = (source: string) =>
  DOMPurify.sanitize(markdownParser.parse(source, { async: false }), {
    ADD_ATTR: ["align", "class"],
    ALLOW_DATA_ATTR: false,
  });
