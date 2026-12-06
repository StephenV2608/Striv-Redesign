// Tiny browser test harness. tests/run.html imports every *.test.js, then calls run().
const tests = [];
export function test(name, fn) { tests.push({ name, fn }); }
export function assert(cond, msg) { if (!cond) throw new Error(msg || "assertion failed"); }
export function assertEqual(actual, expected, msg) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw new Error((msg ? msg + ": " : "") + "expected " + e + ", got " + a);
}
export async function run(out) {
  const failed = [];
  const log = [];
  for (const t of tests) {
    try { await t.fn(); log.push("ok   " + t.name); }
    catch (e) { failed.push(t.name); log.push("FAIL " + t.name + " — " + (e && e.message)); }
  }
  out.textContent = log.join("\n") + "\n" +
    (failed.length ? "RESULT FAIL " + failed.join(" | ") : "RESULT PASS " + tests.length);
}
