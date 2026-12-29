import { Check, ChevronDown, Droplets, Heart, Menu, Search, ShieldCheck, ShoppingBag, Star, Truck } from "lucide-react";
import { DemoHydrationReady } from "@/modules/browser/components/demo-hydration-ready";

export default function BrowserDemoPage() {
  return (
    <main className="min-h-screen bg-card text-card-foreground">
      <DemoHydrationReady />
      <header className="border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-6">
          <a href="#top" className="flex items-center gap-2 text-lg font-bold tracking-tight"><span className="flex size-8 items-center justify-center rounded-xl bg-primary-soft text-primary"><Droplets className="size-4" /></span>aura pet</a>
          <nav className="hidden items-center gap-6 text-xs text-muted-foreground md:flex"><a className="font-medium text-foreground" href="#product">Shop</a><a href="#story">Our story</a><a href="#reviews">Reviews</a></nav>
          <div className="ml-auto flex items-center gap-2"><button className="rounded-lg p-2 text-muted-foreground hover:bg-surface-hover" aria-label="Search"><Search className="size-4" /></button><button className="relative rounded-lg p-2 text-muted-foreground hover:bg-surface-hover" aria-label="Shopping bag"><ShoppingBag className="size-4" /><span className="absolute right-0.5 top-0.5 size-1.5 rounded-full bg-primary" /></button><button className="rounded-lg p-2 text-muted-foreground md:hidden" aria-label="Menu"><Menu className="size-4" /></button></div>
        </div>
      </header>

      <section id="product" className="mx-auto grid max-w-6xl gap-12 px-6 py-10 md:grid-cols-[1.05fr_1fr] md:py-14">
        <div className="relative flex min-h-[390px] items-center justify-center overflow-hidden rounded-3xl bg-agent-cyan-soft">
          <span className="absolute left-5 top-5 rounded-full bg-card px-3 py-1.5 text-[10px] font-medium text-agent-cyan shadow-xs">NEW · ELIO 3L</span>
          <button className="absolute right-5 top-5 flex size-9 items-center justify-center rounded-full bg-card text-muted-foreground shadow-xs" aria-label="Add to favorites"><Heart className="size-4" /></button>
          <svg viewBox="0 0 320 330" className="h-72 w-72 text-agent-cyan" fill="none" aria-label="Elio stainless steel pet fountain illustration">
            <ellipse cx="160" cy="286" rx="108" ry="22" fill="var(--agent-cyan)" fillOpacity="0.12" />
            <path d="M82 174h156l-12 91c-2 17-16 30-33 30h-66c-17 0-31-13-33-30l-12-91Z" fill="var(--card)" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
            <ellipse cx="160" cy="174" rx="79" ry="26" fill="var(--card)" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
            <ellipse cx="160" cy="174" rx="61" ry="17" fill="var(--agent-cyan-soft)" stroke="currentColor" strokeOpacity="0.35" strokeWidth="2" />
            <path d="M151 166V92c0-23 36-23 36 0v20" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
            <path d="M186 111c0 27-37 27-37 54" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" strokeDasharray="3 9" />
            <path d="M117 228c25 13 61 13 86 0" stroke="currentColor" strokeOpacity="0.18" strokeWidth="3" strokeLinecap="round" />
            <circle cx="160" cy="252" r="5" fill="var(--success)" />
          </svg>
          <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5"><span className="h-1.5 w-5 rounded-full bg-agent-cyan" /><span className="size-1.5 rounded-full bg-border-strong" /><span className="size-1.5 rounded-full bg-border-strong" /></div>
        </div>

        <div className="flex flex-col justify-center py-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-agent-cyan">Thoughtful hydration</p>
          <h1 id="product-title" className="mt-3 text-3xl font-semibold tracking-[-0.035em]">Elio 智能宠物饮水机</h1>
          <p id="product-subtitle" className="mt-3 text-sm leading-6 text-muted-foreground">3L 304 不锈钢机身，无线静音水泵，让每一口水都干净、安心。</p>
          <div className="mt-4 flex items-center gap-2"><span className="flex text-warning">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className="size-3.5" fill="currentColor" />)}</span><a href="#reviews" className="text-[11px] text-muted-foreground underline underline-offset-2">4.9 · 328 reviews</a></div>
          <div className="mt-6 flex items-end gap-2"><span id="product-price" className="text-3xl font-semibold tracking-tight">$29.99</span><span className="pb-1 text-xs text-muted-foreground line-through">$39.99</span><span className="mb-1 rounded-md bg-success-soft px-2 py-0.5 text-[10px] font-medium text-success">Save 25%</span></div>
          <div className="mt-6 space-y-3 border-y py-5">
            {["无线静音水泵，夜间运行低于 30dB", "缺水自动断电，附赠备用泵", "免工具拆洗，通用滤芯更方便"].map((feature) => <p key={feature} className="flex items-center gap-2.5 text-xs text-secondary-foreground"><span className="flex size-5 items-center justify-center rounded-full bg-success-soft text-success"><Check className="size-3" /></span>{feature}</p>)}
          </div>
          <button className="mt-5 flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-xs"><span><span className="block text-[10px] text-muted-foreground">Color</span><span className="mt-1 block font-medium">Brushed steel</span></span><ChevronDown className="size-4 text-muted-foreground" /></button>
          <button id="add-to-cart" className="mt-3 flex h-12 items-center justify-center gap-2 rounded-xl bg-primary text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary-hover"><ShoppingBag className="size-4" />Add to cart · $29.99</button>
          <p className="mt-3 text-center text-[10px] text-muted-foreground">Free shipping · 30-day returns · 2-year warranty</p>
        </div>
      </section>

      <section className="border-y bg-sidebar"><div className="mx-auto grid max-w-6xl gap-5 px-6 py-6 sm:grid-cols-3">{[{ icon: Truck, title: "Fast, free delivery", text: "Ships within 24 hours" }, { icon: ShieldCheck, title: "Two-year warranty", text: "Including a spare pump" }, { icon: Droplets, title: "Healthier hydration", text: "Fresh water, every day" }].map((item) => <div key={item.title} className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-xl bg-card text-primary shadow-xs"><item.icon className="size-4" /></span><div><h2 className="text-xs font-medium">{item.title}</h2><p className="mt-1 text-[10px] text-muted-foreground">{item.text}</p></div></div>)}</div></section>

      <section id="reviews" className="mx-auto max-w-6xl px-6 py-10"><div className="flex items-end justify-between"><div><p className="text-[10px] font-medium uppercase tracking-widest text-primary">Customer stories</p><h2 className="mt-2 text-xl font-semibold tracking-tight">Loved by pets and their people</h2></div><a href="#product" className="text-[11px] text-primary">Read all reviews →</a></div><div className="mt-6 grid gap-4 md:grid-cols-2">{[{ quote: "It is genuinely quiet. My cat started drinking from it on the first day.", name: "Sophie & Milo" }, { quote: "The steel bowl is so easy to clean, and the spare pump is a thoughtful touch.", name: "Daniel & Luna" }].map((review) => <article key={review.name} className="rounded-2xl border p-5"><div className="flex text-warning">{[1, 2, 3, 4, 5].map((star) => <Star key={star} className="size-3" fill="currentColor" />)}</div><blockquote className="mt-3 text-sm leading-6">“{review.quote}”</blockquote><p className="mt-4 text-[11px] text-muted-foreground">{review.name} · Verified buyer</p></article>)}</div></section>

      <footer id="story" className="border-t"><div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-[10px] text-muted-foreground"><span>© 2026 Aura Pet · Better days, together.</span><span>Same-origin interactive demo</span></div></footer>
    </main>
  );
}
