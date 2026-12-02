import { CropGuideEntry } from '../types';

export const CROP_GUIDE_DATA: CropGuideEntry[] = [
  {
    id: 'rice',
    cropName: 'Rice (Paddy)',
    hindiName: 'धान',
    emoji: '🌾',
    category: 'Cereal Crop',
    summary: 'Staple Kharif/Rabi grain crop sensitive to fungal blast, false smut, and bacterial leaf blight during humid stages.',
    diseases: [
      {
        name: 'Rice Blast',
        pathogen: 'Magnaporthe oryzae (Fungus)',
        severity: 'High',
        symptoms: 'Diamond- or spindle-shaped gray spots with dark brown borders on leaves; neck rot causes empty white panicles.',
        prevention: [
          'Avoid excessive Nitrogen top-dressing.',
          'Treat seeds with Tricyclazole or Carbendazim (2 g/kg).',
          'Maintain shallow standing water (2–5 cm).',
        ],
        treatment: 'Spray Tricyclazole 75 WP (0.6 g/L) or Isoprothiolane 40 EC (1.5 mL/L) at early lesion stage.',
      },
      {
        name: 'False Smut',
        pathogen: 'Ustilaginoidea virens (Fungus)',
        severity: 'Moderate',
        symptoms: 'Individual rice grains transform into velvety yellow-orange to dark greenish-black spore balls.',
        prevention: [
          'Use certified disease-free seeds.',
          'Avoid late planting and high humidity nitrogen surges.',
        ],
        treatment: 'Spray Propiconazole 25 EC (1 mL/L) or Copper Oxychloride at booting to early heading.',
      },
      {
        name: 'Bacterial Leaf Blight (BLB)',
        pathogen: 'Xanthomonas oryzae (Bacteria)',
        severity: 'High',
        symptoms: 'Water-soaked wavy yellow-white stripes starting from leaf tips and margins, drying rapidly.',
        prevention: [
          'Drain excess water; stop plot-to-plot irrigation.',
          'Avoid clipping seedling tips at transplanting.',
        ],
        treatment: 'Copper Oxychloride (2.5 g/L) + Streptocycline (100 mg/L) spray.',
      },
    ],
  },
  {
    id: 'tomato',
    cropName: 'Tomato',
    hindiName: 'टमाटर',
    emoji: '🍅',
    category: 'Vegetable',
    summary: 'High-value solanaceous vegetable vulnerable to early blight, late blight, leaf curl virus, and septoria spot.',
    diseases: [
      {
        name: 'Early Blight',
        pathogen: 'Alternaria solani (Fungus)',
        severity: 'Moderate',
        symptoms: 'Dark brown concentric rings (target-board pattern) appearing first on older lower leaves with yellow halos.',
        prevention: [
          'Stake plants and prune lower 12 inches of leaves.',
          'Mulch soil to prevent rain-splash spore spread.',
          'Water strictly at the base, not overhead.',
        ],
        treatment: 'Chlorothalonil 75 WP (2 g/L) or Mancozeb 75 WP (2.5 g/L); organic: Bacillus subtilis or Neem oil.',
      },
      {
        name: 'Late Blight',
        pathogen: 'Phytophthora infestans (Oomycete)',
        severity: 'High',
        symptoms: 'Irregular water-soaked gray-green blotches turning dark brown with white cottony mold underneath.',
        prevention: [
          'Ensure wide plant spacing for airflow.',
          'Remove and destroy infected plants immediately.',
        ],
        treatment: 'Cymoxanil + Mancozeb (2.5 g/L) or Metalaxyl-M preventative spray before cool rains.',
      },
      {
        name: 'Tomato Yellow Leaf Curl Virus',
        pathogen: 'TYLCV (Begomovirus via Whiteflies)',
        severity: 'High',
        symptoms: 'Upward leaf curling, yellow margins, stunted bushy growth, and flower drop.',
        prevention: [
          'Control whiteflies using yellow sticky traps and neem oil.',
          'Use insect-proof net houses for seedlings.',
        ],
        treatment: 'No chemical cure for virus; uproot infected plants and spray Imidacloprid/Neem for vector control.',
      },
    ],
  },
  {
    id: 'potato',
    cropName: 'Potato',
    hindiName: 'आलू',
    emoji: '🥔',
    category: 'Tuber Crop',
    summary: 'Cool-season tuber crop where early detection of late blight prevents rapid whole-field collapse.',
    diseases: [
      {
        name: 'Late Blight',
        pathogen: 'Phytophthora infestans',
        severity: 'High',
        symptoms: 'Rapidly expanding dark water-soaked lesions on leaves and stems with white fungal rings in morning dew.',
        prevention: [
          'Use certified disease-free seed tubers.',
          'Properly earth up ridges to shield tubers from spores.',
        ],
        treatment: 'Spray Metalaxyl + Mancozeb (2 g/L) or Dimethomorph at 7–10 day intervals during foggy weather.',
      },
      {
        name: 'Early Blight',
        pathogen: 'Alternaria solani',
        severity: 'Moderate',
        symptoms: 'Circular dark spots with concentric rings on mature leaves.',
        prevention: [
          'Maintain balanced Potassium and Nitrogen levels.',
          'Practice 3-year non-solanaceous crop rotation.',
        ],
        treatment: 'Mancozeb 75 WP (2 g/L) or Azoxystrobin foliar spray.',
      },
    ],
  },
  {
    id: 'corn',
    cropName: 'Corn (Maize)',
    hindiName: 'मक्का',
    emoji: '🌽',
    category: 'Cereal Crop',
    summary: 'Broad-leaved cereal crop affected by common rust, northern leaf blight, and gray leaf spot.',
    diseases: [
      {
        name: 'Common Rust',
        pathogen: 'Puccinia sorghi (Fungus)',
        severity: 'Moderate',
        symptoms: 'Cinnamon-brown oval pustules scattered across both upper and lower leaf surfaces.',
        prevention: [
          'Plant rust-resistant hybrid varieties.',
          'Eliminate volunteer maize plants.',
        ],
        treatment: 'Azoxystrobin + Difenoconazole (1 mL/L) or Mancozeb (2 g/L) if severe before tasseling.',
      },
      {
        name: 'Northern Leaf Blight',
        pathogen: 'Exserohilum turcicum',
        severity: 'Moderate',
        symptoms: 'Long cigar-shaped grayish-green necrotic lesions (2–15 cm) parallel to leaf veins.',
        prevention: [
          'Deep plough infected crop residues.',
          'Rotate maize with soybean or pulses.',
        ],
        treatment: 'Propiconazole 25 EC (1 mL/L) at early cob-leaf infection.',
      },
    ],
  },
  {
    id: 'sunflower',
    cropName: 'Sunflower',
    hindiName: 'सूरजमुखी',
    emoji: '🌻',
    category: 'Oilseed Crop',
    summary: 'Oilseed crop vulnerable to Alternaria leaf spot, downy mildew, and head rot under high humidity.',
    diseases: [
      {
        name: 'Alternaria Leaf Blight',
        pathogen: 'Alternaria helianthi',
        severity: 'Moderate',
        symptoms: 'Dark brown angular spots with yellow halos merging to blight entire leaves and stems.',
        prevention: [
          'Use treated certified seed and proper spacing.',
          'Avoid continuous sunflower cultivation on the same plot.',
        ],
        treatment: 'Spray Mancozeb (2.5 g/L) or Iprodione at flowering stage.',
      },
    ],
  },
  {
    id: 'wheat',
    cropName: 'Wheat',
    hindiName: 'गेहूँ',
    emoji: '🌾',
    category: 'Cereal Crop',
    summary: 'Major Rabi cereal crop susceptible to yellow/brown/black rust and powdery mildew.',
    diseases: [
      {
        name: 'Yellow (Stripe) Rust',
        pathogen: 'Puccinia striiformis',
        severity: 'High',
        symptoms: 'Bright yellow-orange pustules arranged in linear stripes along leaf veins.',
        prevention: [
          'Grow rust-resistant wheat cultivars.',
          'Monitor fields during cool, moist February mornings.',
        ],
        treatment: 'Spray Propiconazole 25 EC (1 mL/L) or Tebuconazole immediately at hot-spot detection.',
      },
    ],
  },
  {
    id: 'apple',
    cropName: 'Apple',
    hindiName: 'सेब',
    emoji: '🍎',
    category: 'Orchard Fruit',
    summary: 'Temperate fruit tree commonly affected by apple scab, black rot, and cedar apple rust.',
    diseases: [
      {
        name: 'Apple Scab',
        pathogen: 'Venturia inaequalis',
        severity: 'High',
        symptoms: 'Olive-green velvety spots on leaves turning dark scabby and causing premature leaf drop and cracked fruit.',
        prevention: [
          'Shred or compost fallen autumn leaves.',
          'Prune trees for open canopy airflow.',
        ],
        treatment: 'Captan 50 WP (2.5 g/L) or Myclobutanil from green-tip to petal-fall stage; organic: Lime Sulfur.',
      },
    ],
  },
  {
    id: 'grape',
    cropName: 'Grape',
    hindiName: 'अंगूर',
    emoji: '🍇',
    category: 'Vineyard Fruit',
    summary: 'Perennial vine requiring canopy airflow management to curb black rot, downy mildew, and powdery mildew.',
    diseases: [
      {
        name: 'Black Rot',
        pathogen: 'Guignardia bidwellii',
        severity: 'High',
        symptoms: 'Tan circular leaf spots with black fruiting dots; berries shrivel into hard black mummies.',
        prevention: [
          'Remove mummified berries during winter pruning.',
          'Keep canopy open via shoot positioning.',
        ],
        treatment: 'Captan or Myclobutanil spray from bud break through veraison.',
      },
    ],
  },
];
