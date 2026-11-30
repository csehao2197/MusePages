import { createElement as h } from "react";
import { createLucideIcon, Send } from "lucide-react";

const Instagram = createLucideIcon("Instagram",
[
    ["rect", { x: "2", y: "2", width: "20", height: "20", rx: "5", key: "frame" }],
    ["circle", { cx: "12", cy: "12", r: "4", key: "lens" }],
    ["path", { d: "M17.5 6.5h.01", key: "light" }]
]);

const video = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260511_213626_db1bde2b-521c-4b22-91f3-35c072eb8771.mp4";

function Logo({ red = false }: { red?: boolean })
{
    return h("svg", { width: red ? 26 : 30, height: red ? 20 : 22, viewBox: "0 0 30 22", fill: "none", "aria-hidden": true },
        ...["M2 4C2 4 8 1 15 6C22 11 28 8 28 8", "M2 16C2 16 8 13 15 18C22 23 28 20 28 20"].map((d) =>
            h("path", { key: d, d, stroke: red ? "#e02b10" : "white", strokeWidth: 3.5, strokeLinecap: "round" })));
}

export default function Page()
{
    return h("div", { className: "scene relative w-full min-h-screen overflow-hidden", style: { backgroundColor: "#e02b10" } },
        h("video", { className: "backdrop absolute inset-0 w-full h-full object-cover", autoPlay: true, muted: true, loop: true, playsInline: true, src: video, "aria-label": "Abstract red creative studio film" }),
        h("nav", { className: "nav absolute top-0 left-0 right-0 z-30 flex items-center justify-between", "aria-label": "Main navigation" },
            h("div", { className: "cluster" }, h(Logo),
                h("div", { className: "links" },
                    h("button", { className: "pill current" }, "HOME"),
                    ...["RITUALS", "RATES"].map((text) => h("button", { key: text, className: "pill" }, text)))),
            h("div", { className: "cluster" },
                h("button", { className: "icon", "aria-label": "Instagram" }, h(Instagram, { size: 18, strokeWidth: 1.5 })),
                h("button", { className: "icon send", "aria-label": "Send a message" }, h(Send, { size: 16, strokeWidth: 1.5 })),
                h("button", { className: "pill reserve" }, "Reservations"))),
        h("div", { className: "content relative z-20 min-h-screen flex flex-col" },
            h("div", { className: "spacer h-[72px] shrink-0" }),
            h("div", { className: "middle flex-1 flex flex-col md:flex-row", style: { maxWidth: "1100px", width: "100%" } },
                h("div", { className: "intro" },
                    h("p", { className: "eyebrow" }, "MARKETING", h("br"), "COLLECTIVE"),
                    h("p", { className: "soft" }, "Creative growth blueprints", h("br"), "for bold brands in Web3 era")),
                h("div", { className: "about" },
                    h("div", { className: "mark" }, h(Logo, { red: true })),
                    h("p", null, "MetricX is the essential growth dashboard for bold agencies. Monitor reach, refine spend, steer campaigns, surface insights, delight your clients every day."),
                    h("p", { className: "muted" }, "Audiences Dashboards Spend", h("br"), "Performance Channels Growth"))),
            h("div", { className: "bottom pb-8 flex flex-col lg:flex-row" },
                h("div", { className: "headline" },
                    h("h1", null, "creative", h("br"), "studio"),
                    h("div", { className: "subrow" },
                        h("p", null, "Sharp ideas only. We craft", h("br"), "brands that own Web3."),
                        h("button", { className: "begin" }, "begin now"))),
                h("div", { className: "stats" },
                    ...[["80%", "Reach uplift"], ["92%", "Client loyalty"]].map(([value, label]) =>
                        h("div", { className: "stat", key: value },
                            h("p", { className: "value" }, value), h("p", { className: "label" }, label)))))));
}
