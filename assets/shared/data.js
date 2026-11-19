/* Shared, fact-checked content for every Bujairi option.
   Sources: tickets.bujairi.sa (booking options, restaurants, Diriyah Access + T&Cs)
   and diriyah.sa/en/places-to-go/bujairi-terrace. Do not invent prices or facts. */
window.BJ = {
  links: {
    access: 'https://tickets.bujairi.sa/en/d/3552/diriyah-access',
    options: 'https://tickets.bujairi.sa/en/g/17/bujairi',
    restaurants: 'https://tickets.bujairi.sa/en/Restaurants/g/17/bujairi',
    contact: 'https://tickets.bujairi.sa/en/ContactUs',
    diriyah: 'https://www.diriyah.sa/en',
    maps: 'https://www.google.com/maps/search/?api=1&query=Bujairi+Terrace+Diriyah',
    phone: 'tel:00966920021727',
    phoneLabel: '+966 92 0021 727',
  },

  // path is relative to the site root; pages in /b/ etc. prefix with '../'
  restaurants: [
    { name: 'Brunch and Cake', type: 'International', slug: 'brunch-and-cake', id: 1, tags: ['cafe'] },
    { name: 'Cova Pasticceria', type: 'Pasticceria', slug: 'cova-pasticceria', id: 3, tags: ['cafe'] },
    { name: 'Long Chim', type: 'Thai', slug: 'long-chim', id: 5, tags: ['dining'] },
    { name: 'Maiz', type: 'Saudi', slug: 'maiz', id: 6, tags: ['dining', 'local'] },
    { name: "Sarabeth's", type: 'American', slug: 'sarabeths', id: 7, tags: ['dining'] },
    { name: 'Somewhere', type: 'Middle Eastern', slug: 'somewhere', id: 8, tags: ['dining'] },
    { name: 'Villa Mamas', type: 'Bahraini', slug: 'villa-mamas', id: 9, tags: ['dining', 'local'] },
    { name: 'Angelina', type: 'French', slug: 'angelina', id: 10, tags: ['cafe'] },
    { name: 'Sum + Things', type: 'International', slug: 'sum-things', id: 11, tags: ['dining'] },
    { name: 'Flamingo Room', type: 'European', slug: 'flamingo-room', id: 12, tags: ['dining'] },
    { name: 'Takya', type: 'Saudi', slug: 'takya', id: 16, tags: ['dining', 'local'] },
    { name: 'Altopiano', type: 'Italian', slug: 'altopiano', id: 17, tags: ['dining'] },
    { name: 'African Lounge', type: 'African', slug: 'african-lounge', id: 19, tags: ['dining'] },
    { name: 'Maison Assouline', type: 'Café & bookshop', slug: 'maison-assouline', id: 20, tags: ['cafe'] },
    { name: 'Dolce&Gabbana Caffè', type: 'Café', slug: 'dolce-and-gabbana-caffe', id: 21, tags: ['cafe'], note: 'Pass not accepted' },
    { name: 'LIZA', type: 'Lebanese', slug: 'liza', id: 22, tags: ['dining'] },
  ].map((r) => ({
    ...r,
    img: `assets/img/r/${r.slug}.jpg`,
    url: `https://tickets.bujairi.sa/en/Restaurants/b/${r.id}/${r.slug}`,
  })),

  access: {
    name: 'Diriyah Access',
    includes: [
      'Access to Bujairi Terrace.',
      'Access to At-Turaif, subject to availability.',
      'Redeemable at all Bujairi Terrace cafés and restaurants, except Dolce&Gabbana.',
    ],
    note: 'Children aged 12 and under enter free. A pass does not hold a table, so reserve your restaurant separately.',
    entry: 'One time, on the selected date',
  },

  hours: {
    bujairi: [['Weekdays', '9 AM – 12 midnight'], ['Weekends', '9 AM – 1 AM']],
    turaif: [['Sat – Thu', '10 AM – 12 midnight'], ['Friday', '2 PM – 12 midnight'], ['Last entry', '11 PM']],
  },

  facts: {
    since: 'December 2022',
    fromKAFD: '9 km',
    fromRUH: '38 km',
    welcome: ['All ages welcome', 'Wheelchair accessible', 'Arabic and English'],
    city: 'Diriyah, Riyadh',
  },

  copy: {
    about: 'Offering the world’s finest cuisine since December 2022, the restaurants and cafés of Bujairi Terrace give a peek into the future of Diriyah, the City of Earth.',
    turaif: 'Walk through the birthplace of the Kingdom in At-Turaif, a UNESCO World Heritage Site, where mudbrick palaces, narrow alleys and open courtyards bring centuries of stories to life.',
  },

  faq: [
    ['Who needs a ticket?', 'Children aged 12 and under enter for free. Children aged 15 and under must be with a responsible adult, and photo ID may be asked for as proof of age.'],
    ['Does my pass hold a table?', 'No. A pass does not guarantee a table in the restaurants, so make a separate reservation at the restaurant you’d like.'],
    ['Can I change my date?', 'Yes, up to 24 hours before your access date, by calling +966 92 0021 727. Each ticket allows one entry on the selected date.'],
    ['Can I bring food or drink?', 'Outside food and drink are not allowed, except for medical needs, nutritional supplements and baby food or formula. Bags may be searched on entry.'],
    ['Where should I buy tickets?', 'Only on the official site or an authorised partner. Tickets bought from unauthorised sellers are not valid.'],
  ],

  // photography (paths relative to site root)
  photos: {
    building: 'assets/img/main-building.webp', // transparent cut-out, At-Turaif
    sky: 'assets/img/sky.jpg',
    texture: 'assets/img/texture.jpg',
    turaifNight: 'assets/img/turaif-night.jpg',
    turaifDay: 'assets/img/ttd-turaif.jpg',
    salwa: 'assets/img/salwa.jpg',
    goldenHour: 'assets/img/golden-hour.jpg',
    terraceDusk: 'assets/img/bujairi-spot.jpg',
    plazaDusk: 'assets/img/plaza-dusk.jpg',
    babSamhan: 'assets/img/bab-samhan.jpg',
    drums: 'assets/img/immersive.jpg',
    balcony: 'assets/img/balcony.jpg',
    dining: 'assets/img/dining.jpg',
    boutique: 'assets/img/boutique.jpg',
    kids: 'assets/img/kids-rides.jpg',
    coffeeCart: 'assets/img/ttd-bujairi.jpg',
    najdiWall: 'assets/img/najdi-wall.jpg',
    palms: 'assets/img/palette.jpg',
    wadi: 'assets/img/ttd-wadi.jpg',
    museum: 'assets/img/ttd-museums.jpg',
    altopiano: 'assets/img/altopiano.jpg',
    dgBoutique: 'assets/img/dg.jpg',
  },
};
