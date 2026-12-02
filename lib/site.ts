export const site = {
  name: 'DataRock Technologies',
  legalName: 'DataRock Technologies LLP',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.datarocktech.com',
  tagline: 'Smart solutions for a digital world',
  description:
    'DataRock Technologies designs, builds and maintains enterprise software, web applications, mobile apps and cloud solutions for growing businesses, from Kochi, Kerala.',
  email: 'info@datarocktech.com',
  careersEmail: 'careers@datarocktech.com',
  phone: '+91 73066 53524',
  phoneHref: 'tel:+917306653524',
  address: {
    street: 'L.R. Towers, 39/2475-B1, E75, South Janatha Road, Palarivattom',
    locality: 'Ernakulam',
    region: 'Kerala',
    postalCode: '682025',
    country: 'IN',
    full: 'L.R. Towers, 39/2475-B1, E75, South Janatha Road, Palarivattom, Ernakulam, Kerala 682025'
  },
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=L.R.+Towers+South+Janatha+Road+Palarivattom+Kochi',
  social: [
    // TODO: replace the shortened LinkedIn link with the full company page URL
    { label: 'LinkedIn', href: 'https://lnkd.in/gaUD28WX' },
    { label: 'X', href: 'https://x.com/datarock_tech' },
    { label: 'Instagram', href: 'https://www.instagram.com/datarocktechnologies/' },
    { label: 'Facebook', href: 'https://www.facebook.com/datarocktech' }
  ]
} as const;
