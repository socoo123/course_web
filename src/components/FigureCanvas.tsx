import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "./Icon";

export interface Illustration {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export interface Scene {
  src: string;
  caption: ReactNode;
}

/** 仅在打开画布时加载分步图。第 0 帧始终是完整图。 */
export function FigureCanvas({ image, title, steps = [], onClose }: {
  image: Illustration;
  title: string;
  steps?: Scene[];
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const end = steps.length;

  useLayoutEffect(() => { dialog.current!.showModal(); }, []);
  useLayoutEffect(() => {
    const el = stage.current!;
    el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
    el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
  }, [zoom]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === end) setPlaying(false);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [playing, step, end]);

  function show(n: number) {
    setPlaying(false);
    setStep(n);
  }

  return (
    <dialog
      className="figure-canvas not-prose"
      style={{ height: `clamp(15rem, calc(min(68rem, 96vw) * ${image.height / image.width} + ${end ? 12 : 10}rem), 92dvh)` }}
      aria-label={title}
      ref={dialog}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) dialog.current!.close(); }}
      onKeyDown={(e) => {
        if (zoom !== 1 || !end) return;
        if (e.key === "ArrowRight" && step < end) show(step + 1);
        else if (e.key === "ArrowLeft" && step > 0) show(step - 1);
        else return;
        e.preventDefault();
      }}
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-x-2 border-b border-line px-5 py-2">
          <strong className="mr-auto text-base font-semibold text-ink">{title}</strong>
          <button type="button" aria-label="缩小" disabled={zoom === 1} onClick={() => setZoom(zoom - 0.5)}><Icon name="minus" /></button>
          <button type="button" aria-label="适应画布" className="min-w-16 text-sm tabular-nums" onClick={() => setZoom(1)}>{zoom === 1 ? "适应" : `${zoom * 100}%`}</button>
          <button type="button" aria-label="放大" disabled={zoom === 3} onClick={() => setZoom(zoom + 0.5)}><Icon name="plus" /></button>
          <button type="button" aria-label="关闭画布" className="ml-3" onClick={() => dialog.current!.close()}><Icon name="x" className="h-5 w-5" /></button>
        </div>
        <div ref={stage} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-white" tabIndex={zoom > 1 ? 0 : -1}>
          <div className="canvas-frames" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
            <img src={image.src} alt={image.alt} data-current={step === 0} />
            {steps.map(({ src }, i) => <img key={src} src={src} alt="" data-current={step === i + 1} />)}
          </div>
        </div>
        <div className="border-t border-line px-6 py-3">
          <div className={`mx-auto max-w-prose text-[15px] leading-relaxed text-ink-2 ${end ? "min-h-[2lh]" : ""}`} aria-live="polite">
            {step ? steps[step - 1].caption : image.alt}
          </div>
          {end > 0 && (
            <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-sm">
              <button type="button" disabled={step === 0} onClick={() => show(0)}>全图</button>
              <button type="button" aria-label="上一步" disabled={!step} onClick={() => show(step - 1)}><Icon name="arrowLeft" /></button>
              <span className="min-w-10 text-center tabular-nums text-ink-2">{step} / {end}</span>
              <button type="button" aria-label="下一步" disabled={step === end} onClick={() => show(step + 1)}><Icon name="arrowRight" /></button>
              <button type="button" className="play-steps" onClick={() => {
                if (!playing && (!step || step === end)) setStep(1);
                setPlaying(!playing && end > 1);
              }}>
                <Icon name={playing ? "pause" : "play"} /> {playing ? "暂停" : step === end ? "重播" : step ? "继续" : "播放"}
              </button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
