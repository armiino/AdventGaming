export function fakeClock() {
  let now = 1000,
    id = 0;
  const tasks = new Map();
  return {
    now: () => now,
    schedule(task, delay) {
      const key = ++id;
      tasks.set(key, { at: now + delay, task });
      return () => tasks.delete(key);
    },
    advance(ms) {
      const end = now + ms;
      let count = 0;
      while (true) {
        const next = [...tasks]
          .filter(([, t]) => t.at <= end)
          .sort((a, b) => a[1].at - b[1].at)[0];
        if (!next) break;
        if (++count > 10000) throw Error('Timer loop');
        tasks.delete(next[0]);
        now = next[1].at;
        next[1].task();
      }
      now = end;
    },
    get pending() {
      return tasks.size;
    },
  };
}
