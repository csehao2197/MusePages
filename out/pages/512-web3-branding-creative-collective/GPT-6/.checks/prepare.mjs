import fs from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import Page from "../page.ts";

const html = `<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Creative growth blueprints for bold brands in the Web3 era.">
    <title>Creative Studio — Marketing Collective</title>
    <link rel="icon" href="data:,">
    <link rel="stylesheet" href="index.css">
</head>
<body>${renderToStaticMarkup(createElement(Page))}</body>
</html>
`;
await fs.writeFile(new URL("../index.html", import.meta.url), html, "utf8");
