import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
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
  children?: ReactNode;
} & (
  | { kind: "diagram"; title: string; steps: Scene[] }
  | { kind: "projection"; time: string; videoUrl?: string; inDraft: boolean }
);

export function StudyFigure(props: Props) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { id, image } = props;
  const diagram = props.kind === "diagram";
  const spread = !diagram && !props.inDraft && image.width <= 440;
  const label = id.startsWith("p") ? `PPT ${id.slice(1)}` : "现场演示";
  const title = diagram ? props.title : `${label} · ${props.time}`;
  const steps = diagram ? props.steps : undefined;
  return (
    <figure id={id} className={`study-figure ${props.kind}${spread ? " spread" : ""}`} tabIndex={-1} aria-label={title}>
      <button
        type="button" className="figure-open" aria-label={`打开画布：${title}`} aria-haspopup="dialog"
        ref={trigger} onClick={() => setOpen(true)}
      >
        <img {...image} loading="lazy" decoding="async" />
        {diagram && (
          <span className="flex items-center justify-between gap-3 pt-2 text-sm leading-relaxed">
            <span className="text-left text-ink-2">{title}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-medium text-course">
              <Icon name="expand" />{steps?.length ? `画布演示 · ${steps.length} 步` : "展开画布"}
            </span>
          </span>
        )}
      </button>
      {!diagram && (
        <div className="not-prose mx-auto flex w-full flex-wrap items-center gap-x-3 pt-1 text-sm text-ink-2" style={{ maxWidth: Math.max(image.width, 320) }}>
          <span className="font-medium tabular-nums">{label}</span>
          {props.videoUrl ? <RecordingTime url={props.videoUrl} time={props.time} /> : props.time}
          <Link className="ml-auto inline-flex min-h-9 items-center gap-1 font-medium text-course" to={`?v=${props.inDraft ? "materials" : "draft"}&section=${id}`}>
            {props.inDraft ? "看课件解读" : "看课堂整理"}<Icon name="arrowRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
      {props.children}
      {open && <FigureCanvas image={image} title={title} steps={steps} onClose={() => {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }} />}
    </figure>
  );
}
