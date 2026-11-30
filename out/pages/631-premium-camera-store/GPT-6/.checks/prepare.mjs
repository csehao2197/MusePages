import fs from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Aperture, Menu, X } from "lucide-react";
import { kits, faqs } from "../data.js";

for (const [name, icon] of [["aperture", Aperture], ["menu", Menu], ["close", X]])
{
    await fs.writeFile(new URL(`../${name}.svg`, import.meta.url),
        renderToStaticMarkup(createElement(icon, { color: "#f5f3ee", size: 24, strokeWidth: 1.5 })));
}
await fs.copyFile(new URL("../../../../../node_modules/lucide-react/LICENSE", import.meta.url),
    new URL("../lucide-license.txt", import.meta.url));

const source = await fs.readFile(new URL("../site.js", import.meta.url), "utf8");
let html = await fs.readFile(new URL("../index.html", import.meta.url), "utf8");
const fullMarkup = new Function("kits", "faqs", "money",
    source.slice(source.indexOf("function camera("), source.indexOf("function catalog(")) + "\nreturn home();")(
        kits, faqs, (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value));
html = html.replace(/(<main id="content" tabindex="-1">)[\s\S]*?(<\/main>)/,
    (_match, opening, closing) => opening + fullMarkup + closing);
await fs.writeFile(new URL("../index.html", import.meta.url), html, "utf8");
