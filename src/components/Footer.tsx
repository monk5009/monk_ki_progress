import { playClick } from '../utils/sounds';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const link = (path: string, label: string) => (
    <a
      href={path}
      onClick={(e) => {
        e.preventDefault();
        playClick();
        onNavigate(path);
      }}
      className="text-[#2f7ec4] dark:text-sky-400 hover:underline transition-colors"
    >
      {label}
    </a>
  );

  return (
    <footer className="mt-8 pb-10 px-4 text-center text-[13px] text-slate-600 dark:text-slate-400 space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
        {link('/', 'Home')}
        <span className="text-slate-300">|</span>
        {link('/games', 'Games')}
        <span className="text-slate-300">|</span>
        {link('/symbols', 'Symbols')}
        <span className="text-slate-300">|</span>
        {link('/font-generator', 'Font generator')}
        <span className="text-slate-300">|</span>
        {link('/flip-clock', 'Clock & Timer')}
        <span className="text-slate-300">|</span>
        {link('/tools', 'All Items')}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[12.5px]">
        {link('/about', 'About')}
        <span className="text-slate-300">|</span>
        {link('/contact', 'Contact')}
        <span className="text-slate-300">|</span>
        {link('/guides', 'Guides')}
        <span className="text-slate-300">|</span>
        {link('/privacy', 'Privacy')}
        <span className="text-slate-300">|</span>
        {link('/terms', 'Terms')}
        <span className="text-slate-300">|</span>
        {link('/brand', 'Brand')}
        <span className="text-slate-300">|</span>
        {link('/admin', 'Admin')}
        <span className="text-slate-300">|</span>
        <span>© {new Date().getFullYear()} Kova</span>
      </div>

      <p className="text-[11.5px] tracking-wide text-slate-500">
        Free browser tools &amp; classic games · Zero file uploads · Sound off by default
      </p>
    </footer>
  );
}
