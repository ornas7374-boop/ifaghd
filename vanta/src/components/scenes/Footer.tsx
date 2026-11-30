export default function Footer() {
  return (
    <footer data-nav="dark" className="flex flex-col gap-6 bg-bg-dark px-4 py-10 text-[13px] text-snow-muted md:flex-row md:items-center md:justify-between md:px-8">
      <div className="flex flex-wrap gap-6">{['Product', 'Pilots', 'Pricing', 'Careers', 'Press', 'Support'].map((l) => <a key={l} href="#" className="transition-colors hover:text-snow">{l}</a>)}</div>
      <div className="flex gap-6"><span>© 2026 Vanta (placeholder)</span><a href="#" className="hover:text-snow">Legal</a></div>
    </footer>
  );
}
