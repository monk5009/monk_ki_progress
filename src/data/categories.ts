import type { CategoryDefinition } from '../types/registry';

export const CATEGORIES: CategoryDefinition[] = [
  { id: 'calculators', name: 'Calculators', shortName: 'Calculators', description: 'Everyday percentages, age, tax, loans, and discounts.', iconName: 'Calculator', order: 1 },
  { id: 'measurement', name: 'Measurement & Conversion', shortName: 'Units & Ruler', description: 'Convert length, height, weight, and measure on screen.', iconName: 'Ruler', order: 2 },
  { id: 'land-property', name: 'Land & Property', shortName: 'Land Area', description: 'Convert Gaj, square feet, acres, and regional plot units.', iconName: 'Map', order: 3 },
  { id: 'pdf-documents', name: 'PDF & Documents', shortName: 'PDF Tools', description: 'Merge, optimize, and create PDF files right in your browser.', iconName: 'FileStack', order: 4 },
  { id: 'image-photo', name: 'Image & Photo', shortName: 'Images', description: 'Compress, resize, and shrink photos to exact target sizes.', iconName: 'Image', order: 5 },
  { id: 'video-audio', name: 'Video & Audio', shortName: 'Media', description: 'Audio cutting, video thumbnails, and browser media helpers.', iconName: 'Video', order: 6 },
  { id: 'text-writing', name: 'Text & Writing', shortName: 'Writing', description: 'Word counts, reading times, formatting, and text cleanup.', iconName: 'FileText', order: 7 },
  { id: 'developer', name: 'Developer Utilities', shortName: 'Developer', description: 'JSON formatting, encoding, hashes, QR codes, and regex.', iconName: 'Braces', order: 8 },
  { id: 'date-time', name: 'Date & Time', shortName: 'Date & Time', description: 'World clocks, time zones, timers, and date math.', iconName: 'Clock', order: 9 },
  { id: 'education', name: 'Education', shortName: 'Education', description: 'GPA, grades, marks, attendance, and study planning.', iconName: 'GraduationCap', order: 10 },
  { id: 'construction', name: 'Home & Construction', shortName: 'Construction', description: 'Estimate paint, tiles, cement, bricks, and room area.', iconName: 'Hammer', order: 11 },
  { id: 'shopping', name: 'Shopping', shortName: 'Shopping', description: 'Compare unit prices, sale discounts, and shopping budgets.', iconName: 'ShoppingBag', order: 12 },
  { id: 'personal-finance', name: 'Personal Finance', shortName: 'Finance', description: 'Budgets, savings growth, compound interest, and deposits.', iconName: 'TrendingUp', order: 13 },
  { id: 'internet-network', name: 'Internet & Network', shortName: 'Network', description: 'Download times, URL checks, and QR scanning utilities.', iconName: 'Wifi', order: 14 },
  { id: 'productivity', name: 'Productivity', shortName: 'Productivity', description: 'Local checklists, notes, timers, and focus planners.', iconName: 'CheckSquare', order: 15 },
  { id: 'smart-assistance', name: 'Smart Assistance', shortName: 'Smart Tools', description: 'Local OCR, browser speech tools, and writing templates.', iconName: 'Sparkles', order: 16 },
  { id: 'social-media', name: 'Social Media', shortName: 'Social', description: 'Character limits, caption formatting, and image sizing.', iconName: 'Share2', order: 17 },
  { id: 'security-privacy', name: 'Security & Privacy', shortName: 'Security', description: 'Password generators, checksums, and metadata removal.', iconName: 'ShieldCheck', order: 18 },
  { id: 'health-fitness', name: 'Health & Fitness', shortName: 'Health', description: 'BMI, running pace, hydration, and fitness estimators.', iconName: 'Activity', order: 19 },
  { id: 'travel', name: 'Travel', shortName: 'Travel', description: 'Fuel cost, trip budgets, distances, and packing lists.', iconName: 'Plane', order: 20 },
  { id: 'business', name: 'Business', shortName: 'Business', description: 'Invoices, quotations, profit margins, and break-even math.', iconName: 'Briefcase', order: 21 },
  { id: 'file-data', name: 'File & Data', shortName: 'Files & Data', description: 'CSV/JSON tools, ZIP archives, and duplicate file checks.', iconName: 'FileArchive', order: 22 },
  { id: 'design-color', name: 'Design & Color', shortName: 'Design', description: 'Color pickers, contrast checks, gradients, and palettes.', iconName: 'Palette', order: 23 },
  { id: 'random-fun', name: 'Random & Fun', shortName: 'Random', description: 'Coin flips, dice rolls, team makers, and name pickers.', iconName: 'Shuffle', order: 24 },
  { id: 'quick-utilities', name: 'Everyday Quick Utilities', shortName: 'Quick Tools', description: 'Electricity cost, fuel mileage, and cooking conversions.', iconName: 'Zap', order: 25 },
  { id: 'games-entertainment', name: 'Games & Entertainment', shortName: 'Games', description: 'Playable classic browser puzzles, board, arcade, and quick reflex games.', iconName: 'Gamepad2', order: 26 },
];

export function getCategoryById(id: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
