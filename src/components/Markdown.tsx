import { Children, isValidElement, memo, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Link } from "react-router-dom";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import "katex/dist/katex.min.css";
import { resolveAsset } from "../lib/content";
import { RecordingTime, StudyFigure } from "./StudyFigure";
import { Icon } from "./Icon";
import { Mermaid } from "./Mermaid";
import { CopyButton } from "./bits";

function textOf(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
  return "";
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const child = Array.isArray(children) ? children[0] : children;
  const className = isValidElement<{ className?: string }>(child) ? child.props.className ?? "" : "";
  const lang = /language-([\w+-]+)/.exec(className)?.[1];
  const code = textOf(children).replace(/\n$/, "");

  if (lang === "mermaid") return <Mermaid code={code} />;

  return (
    <div className="not-prose group relative my-5 overflow-hidden rounded-xl border border-line bg-[rgb(var(--code-bg))]">
      <div className="flex items-center justify-between border-b border-line/70 px-3 py-1">
        <span className="font-mono text-[11px] uppercase tracking-wider text-ink-3">{lang ?? "text"}</span>
        <CopyButton text={code} className="opacity-70 group-hover:opacity-100" />
      </div>
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-[1.7] text-ink">{children}</pre>
    </div>
  );
}

// 没有本机课件图时，直接使用同一页的官网 PDF 链接，避免另存一份页码映射。
function LinkedSlide({ id, title }: { id: string; title: string }) {
  const holder = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [page, setPage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const figure = holder.current!;
    const link = figure.parentElement?.querySelector<HTMLAnchorElement>('a[href^="https://"][href*=".pdf#page="]');
    if (!link) return;

    // 冷缓存下相邻页会排队等同一份 PDF。先加载直达页，快速滚过的页面不启动阅读器。
    let timer: number;
    const observer = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (!entry.isIntersecting) {
        setPage("");
        setLoaded(false);
      } else if (figure.closest("section") === document.activeElement) {
        setPage(link.href);
      } else {
        timer = window.setTimeout(() => setPage(link.href), 150);
      }
    }, { rootMargin: "200px 0px" });
    observer.observe(figure);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  return (
    <figure ref={holder} id={id} className="study-figure art not-prose" aria-label={title}>
      <div className="relative aspect-video overflow-hidden rounded bg-surface">
        {page && (
          <>
            {/* 留出阅读器两侧页边和滚动条；预览固定在本页，滚轮仍然滚动译稿。 */}
            <iframe
              className="pointer-events-none absolute top-0 -left-[9px] h-full w-[calc(100%+33px)] border-0"
              src={page + "&view=Fit&toolbar=0&navpanes=0"}
              title={title} tabIndex={-1} referrerPolicy="no-referrer" onLoad={() => setLoaded(true)}
            />
            <button
              type="button" className="figure-open absolute inset-0 h-full"
              aria-label={`打开画布：${title}`} aria-haspopup="dialog"
              onClick={() => { setExpanded(true); dialog.current!.showModal(); }}
            />
          </>
        )}
        {!loaded && (
          <span className="pointer-events-none absolute inset-0 grid place-content-center bg-surface px-4 text-center text-sm text-ink-2">
            正在从斯坦福载入课件原页…
          </span>
        )}
      </div>
      {page && (
        <dialog
          className="figure-canvas" aria-label={title} ref={dialog} onClose={() => setExpanded(false)}
          onClick={(e) => { if (e.target === e.currentTarget) dialog.current!.close(); }}
        >
          <div className="flex items-center justify-between gap-2 px-5 py-2">
            <strong className="text-base text-ink">{title}</strong>
            <button type="button" aria-label="关闭画布" onClick={() => dialog.current!.close()}>
              <Icon name="x" className="h-5 w-5" />
            </button>
          </div>
          {expanded && (
            <iframe className="block h-[76dvh] w-full border-0" src={page + "&view=Fit&navpanes=0"}
              title={title} referrerPolicy="no-referrer" />
          )}
        </dialog>
      )}
    </figure>
  );
}

interface MarkdownProps {
  source: string;
  baseDir?: string;
  className?: string;
  videoUrl?: string;
}

export const Markdown = memo(function Markdown({ source, baseDir = "/", className = "", videoUrl }: MarkdownProps) {
  const components: Components = {
    pre: ({ children }) => <CodeBlock>{children}</CodeBlock>,
    h3: ({ node: _node, children, ...rest }) => {
      const match = videoUrl && typeof children === "string" && /^((?:\d+:)?\d\d:\d\d)(–.*)$/.exec(children);
      return (
        <h3 {...rest}>
          {match ? <><RecordingTime time={match[1]} url={videoUrl} />{match[2]}</> : children}
        </h3>
      );
    },
    time: ({ node: _node, children, ...rest }) =>
      rest.className === "recording" && videoUrl
        ? <RecordingTime time={textOf(children)} url={videoUrl} />
        : <time {...rest}>{children}</time>,
    figure: ({ node, children, ...rest }) => {
      const { className: kind, id, title } = rest;
      if (id && title && (kind === "diagram" || (videoUrl && (kind === "art" || kind === "demo")))) {
        const [img, ...captions] = Children.toArray(children).filter(isValidElement);
        if (isValidElement<ComponentProps<"img">>(img) && img.props.src) {
          const { src, alt, width, height } = img.props;
          const resolved = resolveAsset(baseDir, src)!;
          if (kind === "art" && src.startsWith("../../sources/") && resolved === src) {
            return globalThis.navigator?.pdfViewerEnabled ? <LinkedSlide id={id} title={title} /> : null;
          }
          const image = { src: resolved, alt: alt ?? "", width: Number(width), height: Number(height) };
          const props = { id, title, image };
          if (kind === "art") return <StudyFigure {...props} kind={kind} />;
          const time = node?.properties.dataTime;
          if (kind === "demo" && typeof time === "string") {
            return <StudyFigure {...props} kind={kind} time={time} videoUrl={videoUrl} excerpt={captions[0]} />;
          }
          if (kind === "diagram") {
            const steps = captions.map((caption, i) => ({
              src: resolveAsset(baseDir, src.replace(/\.svg$/, `-${i + 1}.svg`))!,
              caption: textOf(caption),
            }));
            return <StudyFigure {...props} kind={kind} steps={steps} />;
          }
        }
      }
      return <figure {...rest}>{children}</figure>;
    },
    img: ({ node: _node, src, alt, ...rest }) => (
      <img {...rest} src={resolveAsset(baseDir, src)} alt={alt ?? ""} loading="lazy" decoding="async" />
    ),
    a: ({ node: _node, href, children, ...rest }) => {
      if (href?.startsWith("#/") && href.includes("&section=")) {
        return <Link to={href.slice(1)} {...rest}>{children}</Link>;
      }
      if (href?.startsWith("#") && !href.startsWith("#/")) {
        // HashRouter 下 "#xxx" 会被当成路由，改为页内滚动
        const id = decodeURIComponent(href.slice(1));
        return (
          <a
            href={href}
            {...rest}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
          >
            {children}
          </a>
        );
      }
      const external = !!href && /^https?:/.test(href);
      return (
        <a href={href} {...rest} {...(external ? { target: "_blank", rel: "noreferrer" } : {})}>
          {children}
        </a>
      );
    },
    table: ({ children }) => (
      <div className="not-prose my-6 overflow-x-auto rounded-xl border border-line">
        <table className="reading-table w-full border-collapse text-left text-[14.5px] leading-relaxed">{children}</table>
      </div>
    ),
  };

  return (
    <div className={`reading prose ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          rehypeRaw,
          rehypeSlug,
          rehypeKatex,
          [rehypeHighlight, { detect: false, plainText: ["mermaid", "text", "txt"] }],
        ]}
        components={components}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
});
