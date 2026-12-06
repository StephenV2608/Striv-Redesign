import { test, assert, assertEqual } from "./harness.js";
import { getBrand } from "../js/branding.js";

const index = { alma: "img/logo.png", ghost: "img/logos/does-not-exist.png" };

test("known school with a bundled logo gets its logo and color", async () => {
  const b = await getBrand({ slug: "alma", name: "Alma Cardinals", logo: "" }, { index });
  assert(b.logo && b.logo.naturalWidth > 0, "logo loaded");
  assertEqual(b.primary.toLowerCase(), "#ff0000");
  assertEqual(b.abbr, "ALMA");
  assertEqual(b.name, "Alma Cardinals");
});

test("school missing from the logo index falls back to its abbreviation", async () => {
  const b = await getBrand({ slug: "nowhere", name: "Nowhere Owls", logo: "https://striv.tv/wp-content/uploads/Logo-NWO.png" }, { index });
  assertEqual(b.logo, null);
  assertEqual(b.abbr, "NWO");
});

test("school with no colors gets Striv orange", async () => {
  const b = await getBrand({ slug: "nowhere", name: "Nowhere Owls", logo: "" }, { index });
  assertEqual(b.primary, "#F98315");
  assert(b.abbr.length > 0, "abbr");
});

test("index entry pointing at a missing file gives no logo and no error", async () => {
  const b = await getBrand({ slug: "ghost", name: "Ghost Town", logo: "" }, { index });
  assertEqual(b.logo, null);
});

test("light school colors get dark lettering", async () => {
  const b = await getBrand({ slug: "x", name: "Zed Coyotes", logo: "https://striv.tv/wp-content/uploads/Logo-ANLI.png" }, { index });
  assertEqual(b.primary.toLowerCase(), "#ffbf00");
  assertEqual(b.secondary, "#111117");
});
