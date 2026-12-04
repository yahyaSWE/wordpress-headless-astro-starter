import type { Page } from '@/types/content';

export const aboutPage: Page = {
  id: 'page-about',
  slug: 'om-oss',
  title: 'Om oss',
  seo: {
    title: 'Om oss',
    description: 'Platshållarsida som visar en undersida byggd av sektioner.',
  },
  sections: [
    {
      id: 'intro',
      type: 'rich-text',
      variant: 'narrow',
      html: `<p>Det här är en undersida som renderas via den generiska sidmallen. Innehållet är platshållartext.</p>
<h2>Så fungerar sidan</h2>
<p>Sidan består av en lista med sektioner. Varje sektion har en typ, ett innehåll och en valfri designvariant.</p>
<ul>
  <li>Sektionerna kan läggas till, tas bort och sorteras om.</li>
  <li>Designvarianterna är fördefinierade.</li>
</ul>`,
    },
    {
      id: 'values',
      type: 'features',
      variant: 'list',
      title: 'Exempel på listvariant',
      items: [
        { title: 'Första punkten', description: 'Beskrivning av den första punkten.' },
        { title: 'Andra punkten', description: 'Beskrivning av den andra punkten.' },
      ],
    },
  ],
};
