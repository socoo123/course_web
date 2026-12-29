import { useRef, useState, type ReactNode } from "react";
import { FigureCanvas, type Illustration, type Scene } from "./FigureCanvas";
import { Icon } from "./Icon";

export function RecordingTime({ url, time }: { url: string; time: string }) {
  const link = new URL(url);
  const seconds = time.split(":").reduce((n, s) => n * 60 + Number(s), 0);
  link.searchParams.set("t", String(seconds));
  const label = `从 ${time} 打开原片（新标签页，原站可能有声音）`;
  return (
    <a className="recording-time" href={link.href} title={label} aria-label={label} target="_blank" rel="noreferrer">
      <Icon name="external" className="h-3.5 w-3.5" />{time}
    </a>
  );
}

type Props = {
  id: string;
  image: Illustration;
  title: string;
} & (
  | { kind: "diagram"; steps: Scene[] }
  | { kind: "art" }
  | { kind: "demo"; time: string; videoUrl?: string; excerpt?: ReactNode }
);

export function StudyFigure(props: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { id, image, title } = props;
  const steps = props.kind === "diagram" ? props.steps : undefined;
  const excerpt = props.kind === "demo" && props.excerpt;
  const opener = (
    <button
      type="button" ref={trigger} onClick={() => setOpen(true)} aria-haspopup="dialog"
      aria-label={`${excerpt ? "查看原画面" : "打开画布"}：${title}`}
      className={excerpt ? "inline-flex min-h-9 items-center gap-1 text-course hover:underline" : "figure-open"}
    >
      {/* 先设置懒加载再赋 src，否则切回长译稿时浏览器可能提前请求整讲图片。 */}
      {excerpt ? <><Icon name="expand" />查看原画面</> : <img loading="lazy" decoding="async" {...image} />}
      {steps && (
        <span className="flex items-center justify-between gap-3 pt-2 text-sm leading-relaxed">
          <span className="text-left text-ink-2">{title}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-course">
            <Icon name="expand" />{steps.length ? `画布演示 · ${steps.length} 步` : "展开画布"}
          </span>
        </span>
      )}
    </button>
  );

  return (
    <figure id={id} className={`study-figure ${props.kind}`} tabIndex={-1} aria-label={title}>
      {excerpt || opener}
      {props.kind === "demo" && (
        <figcaption className="flex flex-wrap items-center justify-center gap-x-3">
          <span>{excerpt ? "现场摘录" : "现场"} · {title}</span>
          {props.videoUrl ? <RecordingTime url={props.videoUrl} time={props.time} /> : props.time}
          {excerpt && opener}
        </figcaption>
      )}
      {open && <FigureCanvas image={image} title={title} steps={steps} onClose={() => {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }} />}
    </figure>
  );
}
