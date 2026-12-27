// More live work, shown in the filterable grid. Thumbnails: public/media/work/<id>.webp
// Kinds: '3d' configurators and viewers, 'store' online shops, 'web' websites, 'app' products.
const p = (id, title, kind, url, en, sq) => ({ id, title, kind, url, en, sq });

export const archive = [
  p('salonza', 'Salonza', 'app', 'https://www.salonzaapp.com', 'Booking for salons, clinics and barbers', 'Rezervime për sallone, klinika dhe berberë'),
  p('gk-au', 'Grill King Australia', 'store', 'https://www.grillkingbbqs.com', 'Shopify theme for outdoor kitchens', 'Temë Shopify për kuzhina të jashtme'),
  p('gk-nz', 'Grill King New Zealand', 'store', 'https://www.grillkingbbqs.co.nz', 'Localised Shopify storefront', 'Dyqan Shopify i përshtatur për tregun'),
  p('ari', 'ARI Outdoor Living', 'store', 'https://arioutdoorliving.com', 'Shopify theme for a US brand', 'Temë Shopify për një markë amerikane'),
  p('clickhome', 'Click Home Express', 'store', 'https://clickhomeexpress.com.au', 'Custom Shopify storefront layer', 'Dyqan Shopify i personalizuar'),
  p('novodach', 'Novodach', '3d', 'https://novodach.de', 'Balconies priced in 3D', 'Ballkone me çmim në 3D'),
  p('pezi', 'Pezi Lightbox Studio', '3d', 'https://pezi-light-craft-main.vercel.app', 'Personalised lightbox designer', 'Dizajner tabelash ndriçuese'),
  p('treetosea', 'Tree to Sea', '3d', 'https://treetoseaau.vercel.app', 'Wooden surfboard studio, concept', 'Studio për surfboard druri, koncept'),
  p('ocloco', 'OC LOCO', '3d', 'https://oc-loco-builder.vercel.app', 'Cap designer with embroidery', 'Dizajner kapelesh me qëndisje'),
  p('stacked', 'STACKED', '3d', 'https://stacked-v2.vercel.app', 'Charm bracelet configurator', 'Konfigurator byzylykësh'),
  p('jewel', 'Jewellery designer', '3d', 'https://jewerly-designer.vercel.app', 'Ring models in real time, concept', 'Unaza 3D në kohë reale, koncept'),
  p('feet', 'Painter Pals', '3d', 'https://legendaryfeet.vercel.app', 'Interactive 3D art kit', 'Set arti interaktiv 3D'),
  p('garment', 'Garment Design', '3d', 'https://v0-3-d-garment-configurator.vercel.app', '3D clothing configurator', 'Konfigurator veshjesh 3D'),
  p('dock', 'Aluma-Lite docks', '3d', 'https://soderbloom-site.vercel.app', 'Dock builder, independent concept', 'Ndërtues molesh, koncept i pavarur'),
  p('sauna', 'Sauna space designer', '3d', 'https://arcticwellness.vercel.app', 'Plan a sauna garden, unofficial concept', 'Planifiko një saunë, koncept jozyrtar'),
  p('catmax', 'Cat enclosure designer', '3d', 'https://catmax-design-studio-concept.vercel.app', 'Independent concept for CATMAX', 'Koncept i pavarur për CATMAX'),
  p('basin', 'Concrete basin viewer', '3d', 'https://consculpt-wanaka-demo.vercel.app', 'Colour configurator, unofficial demo', 'Konfigurator ngjyrash, demo jozyrtare'),
  p('granite', 'Worktop configurator', '3d', 'https://granite-installation-configurator.vercel.app', 'Surfaces, layout and quote, demo', 'Sipërfaqe, plan dhe ofertë, demo'),
  p('besu', 'Besu Customs', 'app', 'https://besu-customs.vercel.app', 'AI uniform design platform', 'Platformë uniformash me AI'),
  p('anen', 'ANEN Builds', 'web', 'https://anenbuilds.com', 'My studio', 'Studioja ime'),
  p('stein', 'Stein Gartengestaltung', 'web', 'https://www.stein-gartengestaltung.de/', 'Landscaping company in Germany', 'Kompani peizazhi në Gjermani'),
  p('nuhi', 'Nuhi Gartenbau', 'web', 'https://www.nuhi-gartenbau.de/', 'Gardening company in Germany', 'Kompani kopshtarie në Gjermani'),
];
