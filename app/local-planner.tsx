'use client';
import {useEffect, useState, type ReactNode} from 'react';
import {useDiskStorage} from './planner-storage';

type Change = {key: string; before: string | null; value: string};
const endpoint = '/api/local-planner';

export default function LocalPlanner({children}: {children: ReactNode}) {
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState('Opening local planner…');
  const [failed, setFailed] = useState(false);
  const [retry, setRetry] = useState<() => void>(() => () => {});

  useEffect(() => {
    let active = true;
    let writing = false;
    const pending = new Map<string, Change>();
    const values = new Map<string, string>();

    function guardClose(event: BeforeUnloadEvent) {
      if (pending.size || writing) event.preventDefault();
    }
    async function flush() {
      if (!active || writing || !pending.size) return;
      writing = true;
      setFailed(false);
      setStatus('Saving to this Mac…');
      const batch = Array.from(pending.values(), change => ({...change}));
      try {
        const res = await fetch(endpoint, {
          method: 'PATCH', headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(batch),
        });
        if (!res.ok) throw new Error('Save failed');
        for (const change of batch) {
          const latest = pending.get(change.key)!;
          if (latest.value === change.value) pending.delete(change.key);
          else latest.before = change.value;
        }
      } catch {
        writing = false;
        if (active) {
          setFailed(true);
          setStatus('Changes haven’t reached the file. Keep this tab open and retry.');
        }
        return;
      }
      writing = false;
      if (!active) return;
      if (pending.size) void flush();
      else setStatus('Saved to this Mac');
    }
    async function open() {
      try {
        const res = await fetch(endpoint, {cache: 'no-store'});
        if (!res.ok) throw new Error('Load failed');
        const data: Record<string, string> = await res.json();
        if (!active) return;
        for (const [key, value] of Object.entries(data)) values.set(key, value);
        useDiskStorage({
          getItem: key => values.get(key) ?? null,
          setItem(key, value) {
            const before = values.get(key) ?? null;
            if (before === value) return;
            if (!pending.has(key)) pending.set(key, {key, before, value});
            else pending.get(key)!.value = value;
            values.set(key, value);
            setStatus('Saving to this Mac…');
            queueMicrotask(flush);
          },
        });
        setStatus('Local planner');
        setRetry(() => flush);
        setFailed(false);
        setReady(true);
      } catch {
        if (!active) return;
        setStatus('Couldn’t open the planner file on this Mac.');
        setFailed(true);
        setRetry(() => open);
      }
    }
    window.addEventListener('beforeunload', guardClose);
    void open();
    return () => {
      active = false;
      useDiskStorage(undefined);
      window.removeEventListener('beforeunload', guardClose);
    };
  }, []);
  return <><div className="local-save-status" role="status">{status}
    {failed && <button onClick={retry}>Retry</button>}
  </div>{ready && children}</>;
}
