import { ArrowRight, BellRing, Check, ChevronRight, FileCheck2, ShieldCheck, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

const currentYear = new Date().getFullYear()

export default function Landing() {
  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/" className="brand-lockup"><span className="brand-mark"><ShieldCheck size={21} /></span><span className="brand-name">Warranty<span>Vault</span></span></Link>
        <nav><Link to="/login" className="landing-login">Log in</Link><Link to="/register" className="button button-primary button-small">Create free account <ArrowRight size={15} /></Link></nav>
      </header>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <div className="hero-pill"><Sparkles size={14} /> A little peace of mind, built in</div>
            <h1>Every purchase.<br />One <span>safe place.</span></h1>
            <p className="hero-lede">Your receipts get lost. Warranty dates slip by. Keep your products, proof of purchase, and coverage all together — and never miss a claim window again.</p>
            <div className="hero-actions"><Link to="/register" className="button button-primary button-large">Start your free vault <ArrowRight size={17} /></Link><span>No credit card. Just peace of mind.</span></div>
            <div className="hero-trust"><div className="trust-avatars"><span>J</span><span>M</span><span>A</span><span>+</span></div><span><strong>Your things, thoughtfully organized.</strong><small>Built for the purchases you care about.</small></span></div>
          </div>
          <div className="hero-art" aria-label="Illustration of a protected product warranty dashboard">
            <div className="art-glow" />
            <div className="orbit orbit-one" /><div className="orbit orbit-two" />
            <div className="floating-tag tag-left"><span className="tag-dot green-dot" /> Receipt saved</div>
            <div className="floating-tag tag-right"><BellRing size={14} /><span>14 days left</span></div>
            <div className="vault-card">
              <div className="vault-card-top"><span className="mini-brand"><ShieldCheck size={14} /> WarrantyVault</span><span className="mini-dot-menu">•••</span></div>
              <div className="vault-main-icon"><div><ShieldCheck size={30} /></div><span className="shield-spark">✦</span></div>
              <div className="vault-card-title">Your warranties,<br /><span>under protection.</span></div>
              <div className="vault-card-sub">A little more organized. A lot less worrying.</div>
              <div className="vault-card-stats"><div><strong>All in</strong><small>one place</small></div><span /><div><strong>On time</strong><small>every time</small></div></div>
              <div className="vault-card-check"><Check size={14} /> Your next reminder is taken care of</div>
            </div>
            <div className="art-sparkle sparkle-a">✳</div><div className="art-sparkle sparkle-b">✦</div><div className="art-sparkle sparkle-c">·</div>
          </div>
        </section>
        <section className="landing-benefits"><div><span className="benefit-icon"><FileCheck2 size={19} /></span><span><strong>Receipts, finally found</strong><small>Keep proof of purchase with every product.</small></span></div><div><span className="benefit-icon"><BellRing size={19} /></span><span><strong>A timely heads-up</strong><small>Know when coverage is nearly up.</small></span></div><div><span className="benefit-icon"><ShieldCheck size={19} /></span><span><strong>Just your things</strong><small>Your personal space, private by design.</small></span></div></section>
        <section className="landing-bottom"><div><span className="eyebrow">A BETTER WAY TO KEEP TRACK</span><h2>Be ready when it matters.</h2><p>When something needs fixing, you’ll have the details you need — right where you left them.</p></div><Link to="/register" className="text-link">Make your first product count <ChevronRight size={17} /></Link></section>
      </main>
      <footer className="landing-footer"><Link to="/" className="brand-lockup"><span className="brand-mark"><ShieldCheck size={17} /></span><span className="brand-name">Warranty<span>Vault</span></span></Link><span>Made for the things you love. © {currentYear} WarrantyVault</span></footer>
    </div>
  )
}
