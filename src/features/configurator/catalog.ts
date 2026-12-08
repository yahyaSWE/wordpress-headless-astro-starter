import type { Catalog } from './types';

/** Whole kronor to öre. */
const kr = (amount: number) => amount * 100;

/**
 * Demo catalog. All prices are examples (isDemo) until the owner supplies
 * real ones; the UI labels them "Exempelpriser". Prices exclude VAT.
 */
export const demoCatalog: Catalog = {
  pricingVersion: 'demo-2026-12',
  isDemo: true,
  tiers: [
    { id: 'bas', label: 'Bas', description: 'Det viktigaste, byggt stabilt.', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'pro', label: 'Pro', description: 'Fler val, mer anpassning och automatik.', priceFactorBp: 16_000, weeksFactorBp: 14_000 },
    {
      id: 'enterprise',
      label: 'Enterprise',
      description: 'Skala, hög tillgänglighet och egna krav.',
      priceFactorBp: 25_000,
      weeksFactorBp: 20_000,
    },
  ],
  designLevels: [
    { id: 'standard', label: 'Standard', description: 'Beprövade mönster, snabbt på plats.', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'custom', label: 'Anpassad', description: 'Egen design utifrån ert varumärke.', priceFactorBp: 12_000, weeksFactorBp: 11_500 },
    { id: 'premium', label: 'Premium', description: 'Unik design med animationer och detaljer.', priceFactorBp: 14_500, weeksFactorBp: 13_000 },
  ],
  timelines: [
    { id: 'normal', label: 'Normal takt', description: 'Planerad leverans.', priceFactorBp: 10_000, weeksFactorBp: 10_000 },
    { id: 'fast', label: 'Snabbspår', description: 'Fler utvecklare, cirka 30 % kortare tid.', priceFactorBp: 12_500, weeksFactorBp: 7_000 },
  ],
  projectTypes: [
    {
      id: 'website',
      label: 'Hemsida',
      description: 'Snabb webbplats eller webbshop, headless med CMS.',
      basePrice: kr(25_000),
      weeks: 2,
      features: [
        { id: 'cms', label: 'CMS', description: 'Redigera allt innehåll själv i WordPress.', basePrice: kr(15_000), weeks: 1, color: 'blue' },
        { id: 'shop', label: 'Webbshop', description: 'Produkter, varukorg och kassa.', basePrice: kr(45_000), weeks: 3, color: 'orange', requires: ['cms'] },
        { id: 'blog', label: 'Blogg', description: 'Artiklar, kategorier och nyhetsflöde.', basePrice: kr(8_000), weeks: 0.5, color: 'beige', requires: ['cms'] },
        { id: 'i18n', label: 'Flera språk', description: 'Översatt innehåll och språkväljare.', basePrice: kr(12_000), weeks: 1, color: 'purple' },
        { id: 'booking', label: 'Bokning', description: 'Kunder bokar tider direkt på sajten.', basePrice: kr(18_000), weeks: 1.5, color: 'green' },
        { id: 'forms', label: 'Offertformulär', description: 'Formulär som skickar förfrågningar vidare.', basePrice: kr(9_000), weeks: 0.5, color: 'red' },
        { id: 'seo', label: 'SEO-paket', description: 'Teknisk SEO, strukturerad data och sitemap.', basePrice: kr(10_000), weeks: 0.5, color: 'green' },
        { id: 'analytics', label: 'Analys', description: 'Besöksstatistik och mål, med samtycke.', basePrice: kr(6_000), weeks: 0.5, color: 'beige' },
      ],
    },
    {
      id: 'app',
      label: 'App',
      description: 'Mobilapp för iOS och Android från en kodbas.',
      basePrice: kr(60_000),
      weeks: 4,
      features: [
        { id: 'login', label: 'Inloggning', description: 'Konton, inloggning och profil.', basePrice: kr(20_000), weeks: 1.5, color: 'blue' },
        { id: 'push', label: 'Pushnotiser', description: 'Meddelanden direkt till telefonen.', basePrice: kr(12_000), weeks: 1, color: 'orange' },
        { id: 'payments', label: 'Betalningar', description: 'Kort, Swish och kvitton i appen.', basePrice: kr(25_000), weeks: 2, color: 'green', requires: ['login'] },
        { id: 'offline', label: 'Offlineläge', description: 'Fungerar utan uppkoppling och synkar sedan.', basePrice: kr(22_000), weeks: 2, color: 'purple' },
        { id: 'chat', label: 'Chatt', description: 'Meddelanden mellan användare eller med support.', basePrice: kr(28_000), weeks: 2, color: 'red', requires: ['login', 'push'] },
        { id: 'maps', label: 'Karta', description: 'Plats, karta och vägbeskrivning.', basePrice: kr(14_000), weeks: 1, color: 'beige' },
        { id: 'admin', label: 'Adminpanel', description: 'Webbgränssnitt för att styra appens innehåll.', basePrice: kr(30_000), weeks: 2, color: 'blue' },
      ],
    },
    {
      id: 'system',
      label: 'System',
      description: 'Internt verktyg, plattform eller integration.',
      basePrice: kr(80_000),
      weeks: 5,
      features: [
        { id: 'roles', label: 'Roller', description: 'Användare, roller och behörigheter.', basePrice: kr(20_000), weeks: 1.5, color: 'blue' },
        { id: 'dashboard', label: 'Dashboard', description: 'Nyckeltal och översikt i realtid.', basePrice: kr(25_000), weeks: 2, color: 'orange' },
        { id: 'reports', label: 'Rapporter', description: 'Rapporter och export till Excel och PDF.', basePrice: kr(18_000), weeks: 1.5, color: 'beige', requires: ['dashboard'] },
        { id: 'integrations', label: 'Integrationer', description: 'Koppling mot affärssystem, CRM och lager.', basePrice: kr(35_000), weeks: 3, color: 'green' },
        { id: 'api', label: 'Öppet API', description: 'Dokumenterat API för partner och appar.', basePrice: kr(30_000), weeks: 2, color: 'purple', requires: ['roles'] },
        { id: 'automation', label: 'Automatik', description: 'Regler och flöden som sköter rutinjobb.', basePrice: kr(28_000), weeks: 2, color: 'red' },
        { id: 'ai', label: 'AI-assistent', description: 'Svarar, sammanfattar och sorterar åt er.', basePrice: kr(40_000), weeks: 2.5, color: 'purple' },
        { id: 'audit', label: 'Spårbarhet', description: 'Logg över vem som gjorde vad och när.', basePrice: kr(15_000), weeks: 1, color: 'beige', requires: ['roles'] },
      ],
    },
  ],
};
