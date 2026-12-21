// Demo data used on first load (and when "Reset demo data" is pressed).
// Product list adapted from the reference repo's src/product_db/products.json.
const now = new Date().toISOString()
const p = (id, name, brand, category, volume, description, actives) => ({
  id, name, brand, category, volume, description, actives, imageUrl: null, createdAt: now, updatedAt: now,
})

export const seedProducts = [
  p('p1', 'Hydrating Cleanser', 'CeraVe', 'cleanser', '237ml', 'Gentle hydrating cleanser that removes dirt and makeup while maintaining natural moisture.', ['ceramides', 'hyaluronic acid', 'niacinamide']),
  p('p2', 'Niacinamide 10% + Zinc 1%', 'The Ordinary', 'serum', '30ml', 'High-strength niacinamide to reduce the appearance of blemishes and balance visible sebum.', ['niacinamide', 'zinc']),
  p('p3', 'Moisturizing Cream', 'CeraVe', 'moisturizer', '454g', "Rich daily face and body moisturizer that helps restore skin's natural barrier.", ['ceramides', 'hyaluronic acid', 'dimethicone']),
  p('p4', 'Daily Hydrating Toner', 'Cetaphil', 'toner', '237ml', 'Hydrating toner for normal to dry skin with glycerin and hyaluronic acid.', ['glycerin', 'hyaluronic acid']),
  p('p5', 'Anthelios Sunscreen SPF 60', 'La Roche-Posay', 'sunscreen', '50ml', 'Broad-spectrum sun protection with a lightweight finish.', ['zinc oxide', 'avobenzone']),
  p('p6', 'Hydro Boost Water Gel', 'Neutrogena', 'moisturizer', '50ml', 'Oil-free gel moisturizer that quenches dry skin.', ['hyaluronic acid']),
  p('p7', 'Creamy Eye Treatment with Avocado', "Kiehl's", 'eye-care', '15ml', 'Rich eye cream that nourishes the delicate eye area.', ['avocado oil', 'shea butter']),
  p('p8', 'Hyaluronic Acid 2% + B5', 'The Ordinary', 'serum', '30ml', 'Hydration support formula with ultra-pure hyaluronic acid.', ['hyaluronic acid', 'panthenol']),
  p('p9', 'Gentle Skin Cleanser', 'Cetaphil', 'cleanser', '225ml', 'Soap-free, non-irritating cleanser for sensitive skin.', []),
  p('p10', 'Advanced Snail 96 Mucin Power Essence', 'COSRX', 'essence', '100ml', 'Lightweight essence that repairs and hydrates.', ['snail mucin', 'hyaluronic acid']),
  p('p11', '2% BHA Liquid Exfoliant', "Paula's Choice", 'exfoliant', '118ml', 'Leave-on exfoliant that unclogs pores and smooths texture.', ['salicylic acid']),
  p('p12', 'Cicapair Tiger Grass Color Correcting Treatment', 'Dr. Jart+', 'treatment', '50ml', 'Green-to-beige treatment that neutralises redness.', ['centella asiatica']),
  p('p13', 'Retinol 0.5% in Squalane', 'The Ordinary', 'serum', '30ml', 'Moderate-strength retinol serum for signs of ageing.', ['retinol', 'squalane']),
  p('p14', 'C E Ferulic', 'SkinCeuticals', 'serum', '30ml', 'Antioxidant vitamin C serum for daytime protection.', ['vitamin c', 'vitamin e', 'ferulic acid']),
]

export const seedRoutines = [
  {
    id: 'r1', name: 'Morning Glow', timeOfDay: 'am', notes: 'Wait ~1 min between serum layers.',
    items: [
      { productId: 'p1', step: 'cleanser' },
      { productId: 'p4', step: 'toner' },
      { productId: 'p14', step: 'serum' },
      { productId: 'p8', step: 'serum' },
      { productId: 'p6', step: 'moisturizer' },
      { productId: 'p5', step: 'sunscreen' },
    ],
    createdAt: now, updatedAt: now,
  },
  {
    id: 'r2', name: 'Evening Repair', timeOfDay: 'pm', notes: 'Retinol 3x a week — skip on BHA nights.',
    items: [
      { productId: 'p9', step: 'cleanser' },
      { productId: 'p10', step: 'essence' },
      { productId: 'p13', step: 'serum' },
      { productId: 'p7', step: 'eye-care' },
      { productId: 'p3', step: 'moisturizer' },
    ],
    createdAt: now, updatedAt: now,
  },
  {
    id: 'r3', name: 'Weekly Reset', timeOfDay: 'pm', notes: 'Once a week, in place of retinol.',
    items: [
      { productId: 'p1', step: 'cleanser' },
      { productId: 'p11', step: 'exfoliant' },
      { productId: 'p12', step: 'treatment' },
      { productId: 'p3', step: 'moisturizer' },
    ],
    createdAt: now, updatedAt: now,
  },
]

// Pretend "recognition catalog" the mock analyzer draws from.
export const mockCatalog = [
  { name: 'Lala Retro Whipped Cream', brand: 'Drunk Elephant', category: 'moisturizer', volume: '50ml', description: 'Rich whipped moisturizer with six African oils.', actives: ['ceramides', 'plant oils', 'peptides'] },
  { name: 'Azelaic Acid Suspension 10%', brand: 'The Ordinary', category: 'treatment', volume: '30ml', description: 'Brightening formula that targets uneven tone and texture.', actives: ['azelaic acid'] },
  { name: 'Relief Sun: Rice + Probiotics SPF50+', brand: 'Beauty of Joseon', category: 'sunscreen', volume: '50ml', description: 'Lightweight organic sunscreen with a dewy finish.', actives: ['rice extract', 'probiotics'] },
  { name: 'Glycolic Acid 7% Exfoliating Toner', brand: 'The Ordinary', category: 'exfoliant', volume: '240ml', description: 'Exfoliating toner that improves radiance and texture.', actives: ['glycolic acid', 'aloe vera'] },
  { name: 'Toleriane Hydrating Gentle Cleanser', brand: 'La Roche-Posay', category: 'cleanser', volume: '400ml', description: 'Milky cleanser for normal to dry, sensitive skin.', actives: ['ceramides', 'niacinamide', 'glycerin'] },
  { name: 'Good Genes All-In-One Lactic Acid', brand: 'Sunday Riley', category: 'treatment', volume: '30ml', description: 'Exfoliating lactic acid treatment for clarity and glow.', actives: ['lactic acid', 'licorice'] },
  { name: 'Watermelon Glow Niacinamide Dew Drops', brand: 'Glow Recipe', category: 'serum', volume: '40ml', description: 'Highlighting serum that hydrates and evens tone.', actives: ['niacinamide', 'hyaluronic acid', 'watermelon extract'] },
]
