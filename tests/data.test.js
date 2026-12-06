import { test, assertEqual } from "./harness.js";
test("sportOf maps titles", () => {
  const s = window.Striv._parse.sportOf;
  assertEqual(s("Boys Varsity Basketball vs Crete"), "Basketball");
  assertEqual(s("Football: Alma at Crete"), "Football");
  assertEqual(s("VB Tri"), "Volleyball");
  assertEqual(s("Spring Concert"), "Music & Arts");
  assertEqual(s("Senior Night"), "Other");
});
