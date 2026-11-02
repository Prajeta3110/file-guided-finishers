import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Menu, X, MessageCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SITE, SERVICES, PLACEHOLDER, whatsappHref } from "@/lib/site";

const NAV = [
  { to: "/about", label: "About" },
  { to: "/services", label: "Services" },
  { to: "/safety", label: "Driver Verification" },
  { to: "/corporate", label: "Corporate" },
  { to: "/blog", label: "Blog" },
  { to: "/stories", label: "Stories" },
  { to: "/testimonials", label: "Reviews" },
  { to: "/contact", label: "Contact" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 font-display text-xl font-extrabold">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground"><ShieldCheck className="h-5 w-5"/></span>
      <span className="leading-none text-primary">{SITE.name.toUpperCase()}<span className="mt-1 block whitespace-nowrap text-[10px] font-medium normal-case text-muted-foreground">Your Journey, in Trusted Hands.</span></span>
    </Link>
  );
}

function useSignedIn() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  return signedIn;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const signedIn = useSignedIn();
  const account = signedIn ? { to: "/account" as const, label: "My bookings" } : { to: "/customer/login" as const, label: "Customer login" };
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-4 xl:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          <Button asChild variant="ghost" size="sm">
            <Link to={account.to}>{account.label}</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/driver/login">Driver login</Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/book">Book a Driver</Link>
          </Button>
        </div>
        <Button variant="ghost" size="icon" className="min-h-11 min-w-11 xl:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <div className="border-t xl:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 font-medium hover:bg-muted">
                {n.label}
              </Link>
            ))}
            <Link to={account.to} onClick={() => setOpen(false)} className="rounded-md px-2 py-2 font-medium hover:bg-muted">{account.label}</Link>
            <Link to="/driver/login" onClick={()=>setOpen(false)} className="px-2 py-2 font-medium">Driver login</Link>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button asChild variant="outline"><Link to="/become-a-driver" onClick={() => setOpen(false)}>Become a Driver</Link></Button>
              <Button asChild><Link to="/book" onClick={() => setOpen(false)}>Book a Driver</Link></Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-ink text-ink-foreground">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="font-display text-xl font-bold">{SITE.name}</div>
          <p className="mt-3 text-sm opacity-70">{SITE.tagline}.</p>
          <p className="mt-4 flex items-center gap-2 text-xs opacity-60"><ShieldCheck className="h-4 w-4" /> Professional driver services for individuals, families and businesses.</p>
        </div>
        <FooterCol title="Quick links">
          <Link to="/">Home</Link>
          <Link to="/about">About Us</Link>
          <Link to="/services">Our Services</Link>
          <Link to="/safety">Driver Verification</Link>
          <Link to="/blog">Blog</Link>
          <Link to="/stories">Stories</Link>
          <Link to="/testimonials">Customer Reviews</Link>
          <Link to="/corporate">Corporate Solutions</Link>
          <Link to="/service-areas">Service Areas</Link>
          <Link to="/contact">Contact Us</Link>
        </FooterCol>
        <FooterCol title="Customer support">
          <Link to="/faqs">FAQs</Link>
          <Link to="/track">Track Booking</Link>
          <Link to="/customer/login">Customer Login</Link>
          <Link to="/cancellation-policy">Cancellation & Refund Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <span className="mt-2">Phone: {SITE.phone ? <a className="underline" href={`tel:${SITE.phone}`}>{SITE.phone}</a> : PLACEHOLDER}</span>
          <span>Email: {SITE.email ? <a className="underline" href={`mailto:${SITE.email}`}>{SITE.email}</a> : PLACEHOLDER}</span>
        </FooterCol>
        <FooterCol title="Driver partners">
          <Link to="/become-a-driver">Register as a Driver</Link>
          <Link to="/driver/login">Driver Login</Link>
          <Link to="/driver-terms">Driver Terms</Link>
          <Link to="/contact">Partner Support</Link>
        </FooterCol>
      </div>
      <div className="border-t border-charcoal">
        <div className="container-page py-5 text-xs opacity-60">© {new Date().getFullYear()} {SITE.name}. All Rights Reserved.</div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-3 flex flex-col gap-2 text-sm opacity-70">{children}</div>
    </div>
  );
}

export function WhatsAppFab() {
  const href = whatsappHref();
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-success text-primary-foreground shadow-lift">
      <MessageCircle />
    </a>
  );
}

export function PageHero({ eyebrow, title, image, children }: { eyebrow?: string; title: string; image?: { src: string; alt: string }; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink text-ink-foreground">
      {image && <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-[110px]" />}
      <div className={`container-page py-16 md:py-20 ${image ? "relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14" : ""}`}>
        <div className="min-w-0">
          {eyebrow && <div className="text-sm font-semibold uppercase tracking-widest text-primary">{eyebrow}</div>}
          <h1 className="mt-3 max-w-3xl text-4xl font-bold md:text-5xl">{title}</h1>
          {children && <div className="mt-4 max-w-2xl text-lg opacity-75">{children}</div>}
        </div>
        {image && (
          <figure className="relative min-w-0">
            <div className="overflow-hidden rounded-2xl shadow-lift ring-1 ring-ink-foreground/10">
              <img src={image.src} alt={image.alt} width={1920} height={912} className="aspect-[16/10] w-full object-cover sm:aspect-[4/3] lg:aspect-[5/4]" />
            </div>
            <figcaption className="mt-2 text-xs opacity-50">Image is illustrative.</figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

export function Section({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`container-page py-16 md:py-20 ${className}`}>{children}</section>;
}
