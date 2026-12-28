export interface GuideArticle {
  id: string;
  title: string;
  summary: string;
  categoryLabel: string;
  readTime: string;
  relatedToolSlug: string;
  steps: string[];
  tip: string;
}

export const GUIDES: GuideArticle[] = [
  {
    id: 'shrink-photo-under-100kb',
    title: 'How to shrink a photo under 100 KB without uploading it',
    summary: 'Exam portals, job sites, and visa forms often reject large camera photos. Here is the quickest private way to fit any size cap.',
    categoryLabel: 'Images',
    readTime: '2 min read',
    relatedToolSlug: 'photo-size-reducer-kb',
    steps: [
      'Open the Photo Size Reducer (Target KB) tool right on this device.',
      'Choose your JPG, PNG, or WebP photo. It is processed inside your browser memory.',
      'Select 100 KB (or 50 KB / 20 KB depending on the form) and click Reduce.',
      'Preview the output to confirm faces or signature lines remain clear, then download.',
    ],
    tip: 'If a PNG screenshot refuses to shrink cleanly, switch the output format to JPG or WebP for dramatically smaller files.',
  },
  {
    id: 'calibrate-online-ruler',
    title: 'How to calibrate an online ruler accurately on any screen',
    summary: 'Laptops and phones have very different pixel densities. A 10-second card check makes your screen ruler trustworthy.',
    categoryLabel: 'Measurement',
    readTime: '2 min read',
    relatedToolSlug: 'online-ruler-cm',
    steps: [
      'Make sure your browser zoom is set to 100%.',
      'Open either the CM/MM or Inches Online Ruler and select Calibrate.',
      'Hold a standard bank card, transit card, or national ID card flat against the calibration box.',
      'Drag the slider until the box edges line up with the card edges and click Save.',
    ],
    tip: 'Every ISO standard credit or debit card measures exactly 85.6 mm (3.37 inches) wide anywhere in the world.',
  },
  {
    id: 'add-or-remove-gst',
    title: 'Adding vs. removing GST: avoid the most common tax mistake',
    summary: 'Removing 18% from a tax-inclusive bill is not the same as multiplying by 0.82. Use this formula check instead.',
    categoryLabel: 'Calculators',
    readTime: '3 min read',
    relatedToolSlug: 'gst-calculator',
    steps: [
      'To add 18% tax to 1,000: multiply by 1.18 to get 1,180.',
      'To remove 18% tax from 1,180: divide by 1.18 to get back to 1,000.',
      'Use "Remove GST" mode in Kova whenever a receipt already includes tax.',
    ],
    tip: 'Always double-check whether your local invoice displays tax-exclusive or tax-inclusive pricing.',
  },
  {
    id: 'gaj-and-regional-land-units',
    title: 'Understanding Gaj, square yards, and regional land measurements',
    summary: 'Before buying or comparing a plot, know which land units are universal and which ones change by region.',
    categoryLabel: 'Land & Property',
    readTime: '3 min read',
    relatedToolSlug: 'gaj-to-square-feet',
    steps: [
      'In standard measurement, 1 Gaj equals 1 square yard, or exactly 9 square feet (3 ft × 3 ft).',
      'Square feet and square meters are internationally consistent and best for comparing properties.',
      'Units such as Bigha and older local Marla values can differ by state or district—always check the deed.',
    ],
    tip: 'Use the standard selector inside our Gaj converters whenever comparing older metric-rounded records.',
  },
];
