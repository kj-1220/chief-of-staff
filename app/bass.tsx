'use client';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Activity } from './data';
import type { BassProgress } from './bass-progress';
import {
  completedMap,
  tempoMap,
  completeStudy,
  studyTempo,
  studyDates,
  tracks,
  type StudyTrack,
} from './bass-study';
export default function Bass({
  progress,
  setProgress,
  initialDate,
  ready,
}: {
  progress: BassProgress;
  setProgress: Dispatch<SetStateAction<BassProgress>>;
  activities: Activity[];
  initialDate: string;
  ready: boolean;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(900);
  const sync = useCallback(() => {
    frame.current?.contentWindow?.postMessage(
      {
        channel: 'cos-bass-v3',
        type: 'state',
        date: initialDate,
        completed: completedMap(progress),
        tempos: tempoMap(progress),
      },
      window.location.origin,
    );
  }, [initialDate, progress]);
  useEffect(() => {
    function receive(e: MessageEvent) {
      if (
        e.origin !== window.location.origin ||
        e.source !== frame.current?.contentWindow
      )
        return;
      const m = e.data;
      if (!m || m.channel !== 'cos-bass-v3') return;
      if (m.type === 'ready') {
        sync();
        return;
      }
      if (
        m.type === 'height' &&
        typeof m.value === 'number' &&
        Number.isFinite(m.value)
      ) {
        setHeight(Math.max(400, Math.min(100000, Math.ceil(m.value))));
        return;
      }
      if (
        typeof m.date !== 'string' ||
        !studyDates.has(m.date) ||
        !tracks.includes(m.track as StudyTrack)
      )
        return;
      if (m.type === 'complete' && typeof m.value === 'boolean')
        setProgress((p) => completeStudy(p, m.date, m.track, m.value));
      if (m.type === 'tempo' && typeof m.value === 'number')
        setProgress((p) => studyTempo(p, m.date, m.track, m.value));
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, [sync, setProgress]);
  useEffect(sync, [sync]);
  if (!ready)
    return <section className="panel">Loading practice data…</section>;
  return (
    <iframe
      ref={frame}
      onLoad={sync}
      title="Bass guided practice"
      src="/bass-v3/index.html"
      style={{
        display: 'block',
        border: 0,
        width: '100%',
        height,
        background: 'transparent',
      }}
    />
  );
}
