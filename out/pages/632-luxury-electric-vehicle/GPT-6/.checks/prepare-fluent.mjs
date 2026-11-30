import fs from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Menu } from "lucide-react";

await fs.writeFile(new URL("../lucide-menu.svg", import.meta.url),
    renderToStaticMarkup(createElement(Menu, { size: 24, strokeWidth: 1.5 })));
await fs.copyFile(new URL("../../../../../node_modules/lucide-react/LICENSE", import.meta.url),
    new URL("../lucide-license.txt", import.meta.url));
const file = new URL("../index.html", import.meta.url);
let html = await fs.readFile(file, "utf8");
if (!html.includes('href="fluent.css"'))
{
    html = html.replace("</head>", () => '    <link rel="stylesheet" href="fluent.css">\n    <link rel="stylesheet" href="fluent-palette.css">\n    <script type="module" src="fluent.js"></script>\n</head>');
}
await fs.writeFile(file, html);
