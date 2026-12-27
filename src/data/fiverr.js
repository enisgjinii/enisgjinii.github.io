// Copied from fiverr.com/enisgjini on 27 December 2026. Update when prices or ratings change.
export const fiverr = { url: 'https://www.fiverr.com/enisgjini', rating: 4.5, count: 21 };

const g = (slug, price, en, sq) => ({ url: `${fiverr.url}/${slug}`, price, en, sq });

export const gigs = [
  g('create-a-3d-product-configurator-using-threejs', 200, ['3D product configurator', 'Colours, parts, uploads and live pricing for Shopify, WooCommerce or custom sites.'], ['Konfigurator 3D', 'Ngjyra, pjesë, ngarkime dhe çmim i drejtpërdrejtë për Shopify, WooCommerce ose faqe tjetër.']),
  g('create-realistic-3d-models-in-glb-for-your-website', 80, ['3D product models', 'Light GLB models from photos, sketches or CAD files.'], ['Modele 3D', 'Modele GLB të lehta nga foto, skica ose skedarë CAD.']),
  g('build-an-animated-premium-website-with-a-3d-hero-section', 400, ['Animated 3D website', 'A 3D opening scene and smooth scroll animation.'], ['Faqe 3D e animuar', 'Skenë hyrëse 3D dhe animacion i butë gjatë lëvizjes.']),
  g('develop-custom-shopify-plus-features-and-integrations', 90, ['Shopify development', 'Theme fixes, custom sections and full rebuilds.'], ['Zhvillim Shopify', 'Rregullime teme, seksione të reja dhe rindërtime.']),
  g('build-a-fast-modern-custom-website-with-nextjs-and-react', 250, ['Next.js website', 'A custom, fast and responsive site.'], ['Faqe Next.js', 'Faqe e personalizuar, e shpejtë dhe responsive.']),
  g('develop-your-custom-web-application-or-saas-mvp', 500, ['Web app or SaaS MVP', 'Accounts, database, payments and deployment.'], ['Aplikacion web ose SaaS', 'Llogari, bazë të dhënash, pagesa dhe publikim.']),
  g('build-a-custom-admin-dashboard-with-invoicing-and-crm', 300, ['Admin dashboard', 'Clients, invoices and reports in one place.'], ['Panel administrimi', 'Klientë, fatura dhe raporte në një vend.']),
  g('build-a-production-ready-rest-api-and-backend-for-your-app', 200, ['API and backend', 'Documented REST API with authentication.'], ['API dhe backend', 'REST API e dokumentuar me autentikim.']),
  g('automate-your-business-workflows-with-ai-and-custom-integrations', 150, ['AI automation', 'Connect your tools and remove repeated work.'], ['Automatizim me AI', 'Lidh mjetet tuaja dhe largo punën përsëritëse.']),
  g('fix-your-failing-github-actions-cicd-and-vercel-deployments', 100, ['CI and deploy fixes', 'GitHub Actions and Vercel pipelines repaired.'], ['Rregullim CI dhe deploy', 'Riparim i GitHub Actions dhe Vercel.']),
];
