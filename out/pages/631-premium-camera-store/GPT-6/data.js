/** @typedef {{id:string,name:string,type:string,use:string,price:number,description:string,specs:string[]}} Offering */
/** @type {Offering[]} */
export const offerings =
[
    { id: "an1", name: "AN-1 body", type: "Camera", use: "Studio", price: 3299, description: "61 MP full-frame detail. 8K open-gate freedom. One considered tool.", specs: ["61 MP full frame", "8K / 30p open gate", "8-stop stabilization", "Weather-sealed magnesium"] },
    { id: "north35", name: "North 35 mm f/1.4", type: "Lens", use: "Street", price: 1199, description: "An honest perspective, from the last train to first light.", specs: ["35 mm prime", "f/1.4 aperture", "480 g", "Weather sealed"] },
    { id: "fieldzoom", name: "Field 24–70 mm f/2.8", type: "Lens", use: "Cinema", price: 1699, description: "A story can change in a second. Keep your options open.", specs: ["24–70 mm zoom", "Constant f/2.8", "790 g", "Weather sealed"] },
    { id: "flash", name: "Lumen Pro", type: "Accessory", use: "Studio", price: 349, description: "Bring a little good light. Compact wireless flash with a 90 m range.", specs: ["60 Ws output", "90 m radio range", "USB-C charging", "320 full-power flashes"] }
];
export const kits =
[
    { name: "Street", price: 4498, lens: "North 35 mm f/1.4", purpose: "Walk light. Stay present.", detail: "AN-1 + North 35. A small footprint and a generous aperture.", spec: "61 MP · 35 mm · f/1.4" },
    { name: "Studio", price: 5347, lens: "Field 24–70 mm f/2.8", purpose: "Every detail, considered.", detail: "AN-1 + Field zoom + Lumen Pro. Precision from brief to final frame.", spec: "61 MP · 24–70 mm · 60 Ws" },
    { name: "Cinema", price: 4998, lens: "Field 24–70 mm f/2.8", purpose: "Give the story room.", detail: "AN-1 + Field zoom. Capture vertically and horizontally from one take.", spec: "8K · Open gate · 10-bit" }
];
export const faqs =
[
    ["Is this a real camera launch?", "No. Aperture North and every product, specification and service shown here are fictional. This is an interactive demonstration, not an offer for sale."],
    ["When would my kit ship?", "The demonstration uses a 4–6 week estimated shipping window. No actual shipment, stock allocation or reservation occurs."],
    ["What does the warranty cover?", "The fictional two-year limited warranty covers manufacturing defects. Accidental damage is excluded; Creator Care is an optional demonstration service."],
    ["Can I return a kit?", "The sample policy provides 30 days from delivery for undamaged kits with all accessories. No return fees or actual returns are processed here."],
    ["Are these actual AN-1 sample photographs?", "No. All product and landscape illustrations are original SVG compositions. Exposure and RAW effects are approximate educational simulations, not sensor measurements."],
    ["What is stored on my device?", "Only kit IDs, quantities and configuration preferences. Reset demo data clears them. Checkout never requests payment or personal identity information."]
];
export function price(configuration)
{
    return 3299 + ({ none: 0, north35: 1199, fieldzoom: 1699 }[configuration.lens] || 0)
        + (configuration.storage === "512" ? 129 : 0) + (configuration.care ? 249 : 0) + (configuration.flash ? 349 : 0);
}
