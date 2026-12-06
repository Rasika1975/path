// Runs student JavaScript against practice test cases inside a disposable Web Worker
// (off the main thread, no DOM access, killed after a timeout).
import type { TestCase } from "./interview";

export interface CaseResult { label: string; ok: boolean; actual?: string; expected: string; error?: string }
export interface RunOutput { results: CaseResult[]; logs: string[]; timedOut: boolean }

const WORKER_SRC = `
const norm = (v) => {
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === 'object') return Object.keys(v).sort().reduce((o, k) => (o[k] = norm(v[k]), o), {});
  return v === undefined ? null : v;
};
const show = (v) => { try { return JSON.stringify(v); } catch { return String(v); } };
self.onmessage = async (e) => {
  const { code, cases } = e.data;
  const logs = [];
  console.log = (...a) => { if (logs.length < 50) logs.push(a.map((x) => typeof x === 'string' ? x : show(x)).join(' ')); };
  const AsyncFn = Object.getPrototypeOf(async function () {}).constructor;
  const results = [];
  for (const c of cases) {
    const expected = show(c.expected);
    try {
      const actual = await new AsyncFn(code + "\\n;" + c.code)();
      results.push({ label: c.label, ok: show(norm(actual)) === show(norm(c.expected)), actual: show(actual), expected });
    } catch (err) {
      results.push({ label: c.label, ok: false, expected, error: String(err && err.message ? err.message : err) });
    }
  }
  self.postMessage({ results, logs });
};`;

export function runTests(code: string, cases: TestCase[], timeoutMs = 4000): Promise<RunOutput> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([WORKER_SRC], { type: "text/javascript" }));
    const worker = new Worker(url);
    const finish = (out: RunOutput) => {
      worker.terminate();
      URL.revokeObjectURL(url);
      resolve(out);
    };
    const timer = window.setTimeout(() => finish({
      results: cases.map((c) => ({ label: c.label, ok: false, expected: JSON.stringify(c.expected), error: "Timed out (possible infinite loop)" })),
      logs: [], timedOut: true,
    }), timeoutMs);
    worker.onmessage = (e: MessageEvent<{ results: CaseResult[]; logs: string[] }>) => {
      window.clearTimeout(timer);
      finish({ ...e.data, timedOut: false });
    };
    worker.onerror = (e) => {
      window.clearTimeout(timer);
      e.preventDefault();
      finish({ results: cases.map((c) => ({ label: c.label, ok: false, expected: JSON.stringify(c.expected), error: e.message || "Syntax error" })), logs: [], timedOut: false });
    };
    worker.postMessage({ code, cases: cases.map((c) => ({ label: c.label, code: c.code, expected: c.expected })) });
  });
}
