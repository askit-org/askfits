import { Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product, ProductDocument } from './product.schema.js';

const INITIAL_PRODUCTS: Partial<Product>[] = [
  // --- SECTION 1: THRIFT (Curated Pre-Loved & Archive Big & Tall) ---
  {
    id: 'thrift-top-01',
    brand: 'Ralph Lauren Archive',
    name: '90s Heavyweight Oxford Shirt — 3XL',
    category: 'Top',
    gender: 'Men',
    section: 'thrift',
    condition: 'Mint • Authenticated',
    fitNote: 'Broad Shoulder • Chest 56" / Length 33"',
    price: 1499,
    mrp: 6500,
    discountPercent: 77,
    rating: 4.9,
    ratingCount: 38,
    sizes: ['3XL'],
    colors: ['Sky Blue'],
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'One-of-one pre-loved heavy Oxford cotton shirt sourced for larger frames. Steam-sanitized with generous shoulder drop.',
    tag: '1-OF-1 THRIFT',
    inStock: true,
  },
  {
    id: 'thrift-top-02',
    brand: 'Eileen Fisher Archive',
    name: 'Relaxed Raw Silk Tunic Top — 2XL',
    category: 'Top',
    gender: 'Women',
    section: 'thrift',
    condition: 'Deadstock • Like New',
    fitNote: 'Fluid Drape • Bust 52" / Hip-Skimming Hem',
    price: 1899,
    mrp: 7200,
    discountPercent: 74,
    rating: 4.8,
    ratingCount: 27,
    sizes: ['2XL'],
    colors: ['Espresso'],
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Minimalist luxury raw silk top in an extended 2XL silhouette. Effortless drape with side vents for unrestricted movement.',
    tag: 'ARCHIVE',
    inStock: true,
  },
  {
    id: 'thrift-bottom-01',
    brand: 'Levi’s 541 Vintage',
    name: 'Athletic Taper Selvedge Denim — Waist 44',
    category: 'Bottom',
    gender: 'Men',
    section: 'thrift',
    condition: 'Mint • Authenticated',
    fitNote: 'Roomy Seat & Thigh • Waist 44" / Inseam 32"',
    price: 1399,
    mrp: 4999,
    discountPercent: 72,
    rating: 4.8,
    ratingCount: 19,
    sizes: ['44'],
    colors: ['Indigo Fade'],
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Built for big thighs and comfortable waistlines with subtle stretch denim. Clean hems, sanitized and ready to wear.',
    tag: '1-OF-1 THRIFT',
    inStock: true,
  },
  {
    id: 'thrift-bottom-02',
    brand: 'Nike ACG Archive',
    name: 'All-Conditions Ripstop Cargo — Waist 42',
    category: 'Bottom',
    gender: 'Unisex',
    section: 'thrift',
    condition: 'Gently Worn',
    fitNote: 'Elasticated Waistband • Fits 40"–44"',
    price: 1899,
    mrp: 6999,
    discountPercent: 73,
    rating: 4.7,
    ratingCount: 22,
    sizes: ['42'],
    colors: ['Olive Slate'],
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Archive utility cargos with gusseted crotch for unrestricted movement and deep bellow pockets.',
    tag: 'RARE FIND',
    inStock: true,
  },
  {
    id: 'thrift-jacket-01',
    brand: 'Carhartt WIP Vintage',
    name: 'Duck Canvas Blanket-Lined Chore Jacket — 4XL',
    category: 'Jackets',
    gender: 'Men',
    section: 'thrift',
    condition: 'Vintage • Gently Worn',
    fitNote: 'Boxy Tall Silhouette • Chest 60"',
    price: 2799,
    mrp: 11500,
    discountPercent: 76,
    rating: 4.9,
    ratingCount: 31,
    sizes: ['4XL'],
    colors: ['Tobacco Brown'],
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Authentic heavyweight canvas workwear jacket broken in to perfection. Roomy armholes for broad shoulders.',
    tag: 'VINTAGE',
    inStock: true,
  },
  {
    id: 'thrift-jacket-02',
    brand: 'Burberry Archive',
    name: 'Gabardine Longline Trench Coat — 5XL',
    category: 'Jackets',
    gender: 'Unisex',
    section: 'thrift',
    condition: 'Mint • Authenticated',
    fitNote: 'Tall Longline Cut • Chest 62"',
    price: 4999,
    mrp: 19999,
    discountPercent: 75,
    rating: 5.0,
    ratingCount: 14,
    sizes: ['5XL'],
    colors: ['Honey Beige'],
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Authenticated heritage trench tailored in a rare 5XL frame. Water-repellent cotton gabardine with signature check lining.',
    tag: 'LUXE THRIFT',
    inStock: true,
  },

  // --- SECTION 2: DESIGN FASHION (Brand-New Designer Clothes for Big & Tall) ---
  {
    id: 'design-top-01',
    brand: 'AskFits Atelier',
    name: 'Tailored European Linen Mandarin Top',
    category: 'Top',
    gender: 'Men',
    section: 'shop',
    fitNote: 'No-Gap Button Placket • Broad Shoulder Gusset',
    price: 2299,
    mrp: 3999,
    discountPercent: 43,
    rating: 4.8,
    ratingCount: 285,
    sizes: ['2XL', '3XL', '4XL', '5XL', '6XL'],
    colors: ['Sandstone', 'Ivory', 'Charcoal'],
    images: [
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Pure breathable linen with hidden stretch side panels and reinforced no-gap buttons engineered for big frames.',
    tag: 'DESIGNER FIT',
    inStock: true,
  },
  {
    id: 'design-top-02',
    brand: 'AskFits Couture',
    name: '260 GSM Architectural Drop-Shoulder Top',
    category: 'Top',
    gender: 'Unisex',
    section: 'shop',
    fitNote: 'Anti-Cling Drape • Extended 32" Length',
    price: 1499,
    mrp: 2499,
    discountPercent: 40,
    rating: 4.9,
    ratingCount: 412,
    sizes: ['2XL', '3XL', '4XL', '5XL', '6XL'],
    colors: ['Obsidian', 'Bone', 'Sage'],
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Structured 260 GSM combed cotton that holds a clean architectural line without clinging, with wider arm openings.',
    tag: 'BESTSELLER',
    inStock: true,
  },
  {
    id: 'design-top-03',
    brand: 'AskFits Noir',
    name: 'Draped Satin Atelier Blouse',
    category: 'Top',
    gender: 'Women',
    section: 'shop',
    fitNote: 'Tailored Bust & Shoulder Ease • 2XL–5XL',
    price: 2199,
    mrp: 3799,
    discountPercent: 42,
    rating: 4.8,
    ratingCount: 176,
    sizes: ['2XL', '3XL', '4XL', '5XL'],
    colors: ['Champagne', 'Onyx'],
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Fluid silk-touch satin blouse cut specifically for fuller silhouettes with French seams and pleated cuffs.',
    tag: 'NEW DROP',
    inStock: true,
  },
  {
    id: 'design-bottom-01',
    brand: 'AskFits Studio',
    name: '4-Way Stretch Tailored Comfort Trousers',
    category: 'Bottom',
    gender: 'Men',
    section: 'shop',
    fitNote: 'Hidden Flex Waistband (+2" Give) • Roomy Thigh',
    price: 2499,
    mrp: 4299,
    discountPercent: 42,
    rating: 4.9,
    ratingCount: 340,
    sizes: ['40', '42', '44', '46', '48', '50'],
    colors: ['Khaki', 'Midnight Navy', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Designer tailored trousers built for big waists and athletic thighs. Wrinkle-resistant twill with an invisible flex waistband.',
    tag: 'BESTSELLER',
    inStock: true,
  },
  {
    id: 'design-bottom-02',
    brand: 'AskFits Atelier',
    name: 'High-Rise Pleated Wide-Leg Trousers',
    category: 'Bottom',
    gender: 'Women',
    section: 'shop',
    fitNote: 'Contoured High Waist • Extended Hip Ease',
    price: 2399,
    mrp: 3999,
    discountPercent: 40,
    rating: 4.7,
    ratingCount: 148,
    sizes: ['38', '40', '42', '44', '46'],
    colors: ['Ivory', 'Charcoal'],
    images: [
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Flowing double-pleat wide-leg trousers tailored for curves and tall frames with deep side pockets.',
    tag: 'DESIGNER FIT',
    inStock: true,
  },
  {
    id: 'design-jacket-01',
    brand: 'AskFits Couture',
    name: 'Suede-Touch Structured Bomber Jacket',
    category: 'Jackets',
    gender: 'Men',
    section: 'shop',
    fitNote: 'Extended Torso & Sleeve • Wide Ribbed Hem',
    price: 3499,
    mrp: 5999,
    discountPercent: 42,
    rating: 4.8,
    ratingCount: 164,
    sizes: ['2XL', '3XL', '4XL', '5XL', '6XL'],
    colors: ['Espresso', 'Black'],
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Luxury faux-suede bomber cut to flatter larger frames with clean vertical lines and zero bunching at the waist.',
    tag: 'DESIGNER EDIT',
    inStock: true,
  },
  {
    id: 'design-jacket-02',
    brand: 'AskFits Heavyweight',
    name: '450 GSM Sculpted Oversized Zip Jacket',
    category: 'Jackets',
    gender: 'Unisex',
    section: 'shop',
    fitNote: 'Dropped Shoulder • Extra-Long Body',
    price: 2699,
    mrp: 4499,
    discountPercent: 40,
    rating: 4.8,
    ratingCount: 192,
    sizes: ['2XL', '3XL', '4XL', '5XL', '6XL'],
    colors: ['Heather Grey', 'Jet Black'],
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=700&q=80',
    ],
    description:
      'Ultra-heavy French terry zip jacket with two-way brushed metal zipper and tailored ribbed cuffs.',
    tag: 'TRENDING',
    inStock: true,
  },
];

@Injectable()
export class ProductsService implements OnModuleInit {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    @InjectModel(Product.name) private productModel: Model<ProductDocument>,
  ) {}

  async onModuleInit() {
    try {
      const count = await this.productModel.countDocuments();
      const hasNewCategories = await this.productModel.countDocuments({
        category: { $in: ['Top', 'Bottom', 'Jackets'] },
      });
      if (count === 0 || hasNewCategories !== count) {
        await this.productModel.deleteMany({});
        await this.productModel.insertMany(INITIAL_PRODUCTS);
        this.logger.log(
          `Seeded ${INITIAL_PRODUCTS.length} AskFits (Thrift + Design Fashion) products`,
        );
      }
    } catch (err) {
      this.logger.warn(
        `Skipping product seed (MongoDB unavailable): ${(err as Error).message}`,
      );
    }
  }

  async findAll(query: {
    q?: string;
    section?: string;
    gender?: string;
    category?: string;
    maxPrice?: string;
    sort?: string;
  }) {
    const filter: Record<string, unknown> = {};

    if (query.section && query.section !== 'All') {
      filter.section = query.section.toLowerCase();
    }
    if (query.gender && query.gender !== 'All') {
      filter.gender = new RegExp(`^${query.gender}$`, 'i');
    }
    if (query.category && query.category !== 'All') {
      filter.category = new RegExp(`^${query.category}$`, 'i');
    }
    if (query.maxPrice) {
      filter.price = { $lte: Number(query.maxPrice) };
    }
    if (query.q) {
      const regex = new RegExp(query.q, 'i');
      filter.$or = [
        { name: regex },
        { brand: regex },
        { category: regex },
        { gender: regex },
        { section: regex },
        { fitNote: regex },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (query.sort === 'price_asc') sortObj = { price: 1 };
    else if (query.sort === 'price_desc') sortObj = { price: -1 };
    else if (query.sort === 'rating') sortObj = { rating: -1 };

    return this.productModel.find(filter).sort(sortObj).exec();
  }

  async findOne(id: string) {
    const product = await this.productModel.findOne({ id }).exec();
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }
}
