/* Central catalogue and commercial rules. Connect these values to the production API when available. */
const SUN_SHOP = (() => {
  const stockDirectory = 'assets/images/typesStock/';
  const stock = [
    {
      file: 'Cherry Red Enduraplast Paint Bucket.png',
      id: 'enduraplast-cherry-red', slug: 'sdg-enduraplast-cherry-red',
      range: 'Enduraplast', colour: 'Cherry Red', hex: '#a83249', family: 'Red',
      spread: [6, 8], price: 899,
    },
    {
      file: 'Dark Chocolate Enduraplast Coating Bucket.png',
      id: 'enduraplast-dark-chocolate', slug: 'dark-chocolate-enduraplast-coating',
      range: 'Enduraplast', colour: 'Dark Chocolate', hex: '#403732', family: 'Brown',
      spread: [6, 8], price: null,
    },
    {
      file: 'Enduraglam Kalahari Paint Bucket.png',
      id: 'enduraglam-kalahari', slug: 'enduraglam-kalahari-paint',
      range: 'Enduraglam', colour: 'Kalahari', hex: '#b7a78a', family: 'Neutral',
      spread: [5, 6], price: null,
    },
    {
      file: 'Enduraglam Peppermint Paint Bucket.png',
      id: 'peppermint-wall-coating', slug: 'peppermint-wall-coating',
      range: 'Enduraglam', colour: 'Peppermint', hex: '#91b94b', family: 'Green',
      spread: [5, 6], price: 899,
    },
  ];

  return {
    config: {
      currency: 'ZAR',
      bulkQuoteThreshold: 10,
      storageKey: 'sun-diverse-cart-v1',
      catalogueVersion: 'types-stock-v1',
    },
    products: stock.map((item) => {
      const image = `${stockDirectory}${item.file}`;
      const name = item.file.replace(/\.png$/i, '').replace(/\bbucket\b/gi, '').replace(/\s+/g, ' ').trim();
      const spread = `${item.spread[0]}–${item.spread[1]} m²`;
      return {
        id: item.id, slug: item.slug, name, brand: 'Sun Diverse Group', category: item.range,
        description: `${item.range} protective decorative wall coating in ${item.colour}, for interior walls, exterior walls and ceilings.`,
        images: [image],
        features: ['Interior & exterior', 'Decorative finish', '20 L'],
        applications: ['Interior walls', 'Exterior walls', 'Ceilings'],
        surfaceTypes: ['Prepared plaster', 'Prepared masonry'],
        specifications: { 'Pack size': '20 L', 'Spread rate': `${spread} per bucket`, 'Finish': 'Textured' },
        coverage: { min: item.spread[0], max: item.spread[1], display: `${spread} per 20 L bucket` },
        finish: 'Textured', environments: ['Interior', 'Exterior'], coatingType: item.range,
        availableSizes: [{ label: '20 L', value: '20l', ...(item.price !== null ? { price: item.price } : {}) }],
        availableColors: [{ name: item.colour, value: item.colour.toLowerCase().replace(/\s+/g, '-'), hex: item.hex, family: item.family, image }],
        customColorAvailable: true, retailPrice: item.price,
        pricingMode: item.price !== null ? 'retail' : 'quote',
        bulkQuoteAvailable: true, minimumOrderQuantity: 1,
      };
    }),
  };
})();

if (typeof window !== 'undefined') window.SUN_SHOP = SUN_SHOP;
if (typeof module !== 'undefined' && module.exports) module.exports = SUN_SHOP;
