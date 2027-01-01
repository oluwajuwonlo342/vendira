import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Share2,
  MessageSquare,
  Check,
  ArrowRight,
  PlusCircle,
  Sparkles,
  Smartphone,
  ChevronRight,
  TrendingUp,
  Menu,
  X,
  Users,
  Zap,
  ShieldCheck,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import VendiraPreloader from '../components/VendiraPreloader';

const Home = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactStatus, setContactStatus] = useState({ type: '', text: '' });

  const closeMenu = () => setMenuOpen(false);

  // Configured via frontend/.env so no contact details are hardcoded
  const supportEmail = import.meta.env.VITE_SUPPORT_EMAIL || '';
  const supportWhatsapp = import.meta.env.VITE_SUPPORT_WHATSAPP || '';
  const cleanWhatsapp = supportWhatsapp.replace(/\D/g, '');

  const handleContactChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({ ...prev, [name]: value }));
    if (contactStatus.text) setContactStatus({ type: '', text: '' });
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();

    if (supportEmail) {
      const subject = encodeURIComponent(`Vendira inquiry from ${contactForm.name}`);
      const body = encodeURIComponent(
        `Name: ${contactForm.name}\nEmail: ${contactForm.email}\n\n${contactForm.message}`
      );
      window.location.href = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
      setContactForm({ name: '', email: '', message: '' });
      setContactStatus({
        type: 'success',
        text: 'Your email client has been opened with your message ready to send.',
      });
      return;
    }

    setContactStatus({
      type: 'info',
      text: 'Contact email is not configured yet. Set VITE_SUPPORT_EMAIL in your frontend .env file or connect this form to a backend endpoint.',
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F4FBF7] text-gray-900 font-sans overflow-x-hidden">

      {/* PRELOADER */}
      <VendiraPreloader oncePerSession={true} />

      {/* PROMO BANNER */}
      <div className="bg-[#075E54] text-white py-2 px-4 text-center text-xs md:text-sm font-medium flex items-center justify-center gap-2">
        <Sparkles className="w-4 h-4 flex-shrink-0 animate-pulse text-emerald-300" />
        <span>Tired of endless "Is this available?" messages? Build your free WhatsApp Catalogue today!</span>
      </div>

      {/* NAVIGATION */}
      <nav className="bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b border-emerald-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center">
          <Link to="/" className="text-xl sm:text-2xl font-black tracking-tight text-[#128C7E] flex items-center">
            <span>Vendira</span>
            <span className="text-[#25D366]">.</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex space-x-5 lg:space-x-8 items-center font-semibold text-sm lg:text-base whitespace-nowrap">
            <a href="#about" className="text-gray-600 hover:text-[#128C7E] transition">About</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-[#128C7E] transition">How It Works</a>
            <a href="#features" className="text-gray-600 hover:text-[#128C7E] transition">Features</a>
            <a href="#contact" className="text-gray-600 hover:text-[#128C7E] transition">Contact</a>
            <Link to="/login" className="text-gray-700 hover:text-[#128C7E] transition">Log in</Link>
            <Link to="/register" className="bg-[#128C7E] text-white px-5 py-2.5 rounded-full hover:bg-[#075E54] transition shadow-md hover:shadow-lg flex items-center">
              Start Free
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          {/* Mobile: CTA + hamburger */}
          <div className="flex items-center gap-2 md:hidden">
            <Link to="/register" className="bg-[#128C7E] text-white px-4 py-2 rounded-full text-sm font-bold">
              Start Free
            </Link>
            <button
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className="p-2 -mr-2 text-gray-700 hover:text-[#128C7E]"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-emerald-50 bg-white px-4 py-3 font-semibold">
            <a href="#about" onClick={closeMenu} className="block py-3 text-gray-700">About</a>
            <a href="#how-it-works" onClick={closeMenu} className="block py-3 text-gray-700 border-t border-gray-50">How It Works</a>
            <a href="#features" onClick={closeMenu} className="block py-3 text-gray-700 border-t border-gray-50">Features</a>
            <a href="#contact" onClick={closeMenu} className="block py-3 text-gray-700 border-t border-gray-50">Contact</a>
            <Link to="/login" onClick={closeMenu} className="block py-3 text-gray-700 border-t border-gray-50">Log in</Link>
          </div>
        )}
      </nav>

      {/* HERO */}
      <header className="relative pt-8 sm:pt-12 md:pt-20 pb-14 sm:pb-20 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">

          <div className="lg:col-span-7 space-y-5 sm:space-y-6 md:space-y-8">
            <div className="inline-flex items-center space-x-2 bg-emerald-100/75 border border-emerald-200 text-[#128C7E] px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider">
              <span className="w-2 h-2 rounded-full bg-[#25D366] animate-ping" />
              <span>Free WhatsApp Catalogue Maker</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 leading-tight">
              Turn Your WhatsApp Into A Beautiful <br className="hidden sm:block" />
              <span className="text-[#128C7E] relative inline-block">
                Online Shop
                <svg className="absolute -bottom-2 left-0 w-full h-3 text-[#25D366]" viewBox="0 0 100 10" preserveAspectRatio="none">
                  <path d="M0,5 Q50,10 100,5" stroke="currentColor" strokeWidth="3" fill="none" />
                </svg>
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-gray-600 max-w-xl leading-relaxed">
              Stop spamming your WhatsApp status with 50 images! Upload your products, share a single link with customers, and receive neatly formatted orders directly in your WhatsApp chats.
            </p>

            {/* Steps */}
            <div className="grid grid-cols-3 gap-2 bg-white p-3 sm:p-4 rounded-2xl border border-emerald-100/50 shadow-sm md:max-w-xl">
              {[
                { n: 1, title: 'Add Products', sub: 'Upload photos & prices' },
                { n: 2, title: 'Share Shop Link', sub: 'Put it in your social bio' },
                { n: 3, title: 'Get WhatsApp Orders', sub: 'Structured DMs' },
              ].map((step, i) => (
                <div key={step.n} className={`text-center px-1 ${i === 1 ? 'border-x border-gray-100' : ''}`}>
                  <span className="bg-emerald-50 text-[#128C7E] w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mx-auto mb-2 border border-emerald-100">{step.n}</span>
                  <p className="text-[11px] sm:text-xs font-bold text-gray-800 leading-tight">{step.title}</p>
                  <span className="text-[10px] text-gray-400 mt-0.5 hidden sm:block">{step.sub}</span>
                </div>
              ))}
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link to="/register" className="w-full sm:w-auto bg-[#128C7E] text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-base sm:text-lg font-bold hover:bg-[#075E54] hover:shadow-xl transition-all text-center flex items-center justify-center gap-2">
                <span>Create Your Shop Free</span>
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link to="/store/demo-store" className="w-full sm:w-auto bg-white text-[#128C7E] border-2 border-[#128C7E] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-base sm:text-lg font-bold hover:bg-[#F4FBF7] transition-all text-center">
                View Demo Store
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 font-semibold sm:pl-2">
              <span className="flex items-center"><Check className="w-4 h-4 mr-1 text-[#25D366] stroke-[3]" /> No complex code</span>
              <span className="flex items-center"><Check className="w-4 h-4 mr-1 text-[#25D366] stroke-[3]" /> Free to start</span>
            </div>
          </div>

          {/* Mobile preview mockup */}
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 sm:w-72 sm:h-72 bg-[#25D366]/20 rounded-full blur-3xl -z-10" />

            <div className="bg-white p-3 sm:p-4 rounded-[2rem] sm:rounded-[2.5rem] shadow-2xl border-4 border-gray-100 w-full max-w-[300px] sm:max-w-[320px]">
              <div className="border border-gray-100 rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden bg-gray-50">
                <div className="bg-[#075E54] text-white p-4 flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-xs text-emerald-300">🏪</div>
                  <div>
                    <h4 className="text-xs font-bold leading-tight">My Clothes Plug</h4>
                    <span className="text-[10px] text-emerald-300">Active Shop</span>
                  </div>
                </div>

                <div className="p-3 space-y-3">
                  <div className="bg-white p-2.5 rounded-xl border border-gray-100 shadow-sm">
                    <div className="h-28 sm:h-32 bg-emerald-50 rounded-lg flex items-center justify-center text-2xl">🧥</div>
                    <div className="mt-2">
                      <p className="text-xs font-extrabold text-gray-800">Casual Oversized jacket</p>
                      <p className="text-[#128C7E] text-xs font-black mt-0.5">₦14,500</p>
                      <div className="flex space-x-1 mt-1">
                        <span className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-medium">Size L</span>
                        <span className="text-[9px] bg-gray-100 px-1.5 py-0.5 rounded text-gray-500 font-medium">Blue</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 border border-emerald-100 p-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-bold text-[#128C7E]">
                    <span className="whitespace-nowrap">Cart: (1 item)</span>
                    <button className="bg-[#25D366] text-white px-3 py-1.5 rounded-lg hover:bg-emerald-500 transition shadow whitespace-nowrap">
                      Order on WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* ABOUT */}
      <section id="about" className="scroll-mt-20 py-14 sm:py-20 bg-emerald-50/40 border-t border-emerald-50 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="text-[#128C7E] font-extrabold text-xs sm:text-sm uppercase tracking-widest">About Vendira</span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-gray-900 leading-tight">
              Built for everyday vendors selling on WhatsApp.
            </h2>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              Vendira was built to fix a frustrating reality for social sellers: posting dozens of status photos every day and answering the same price and availability questions over and over.
            </p>
            <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
              Instead of forcing you to learn complicated e-commerce software, Vendira gives any business a clean, organized catalogue behind one shareable link—while keeping your customer conversations right inside WhatsApp where sales actually close.
            </p>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-emerald-100/70 shadow-sm flex items-start gap-4">
              <div className="bg-emerald-100/60 text-[#128C7E] p-3 rounded-xl flex-shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Made for Social Sellers</h3>
                <p className="text-sm text-gray-600 mt-1">Drop one link in your WhatsApp bio, Instagram, or TikTok so buyers browse everything in seconds.</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-emerald-100/70 shadow-sm flex items-start gap-4">
              <div className="bg-emerald-100/60 text-[#128C7E] p-3 rounded-xl flex-shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Zero Technical Setup</h3>
                <p className="text-sm text-gray-600 mt-1">Upload photos, organize categories, and add sizes or colors straight from your phone or laptop.</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-emerald-100/70 shadow-sm flex items-start gap-4">
              <div className="bg-emerald-100/60 text-[#128C7E] p-3 rounded-xl flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">Clearer Buyer Trust</h3>
                <p className="text-sm text-gray-600 mt-1">Upfront pricing and neat product listings turn casual status viewers into confident repeat buyers.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-20 py-14 sm:py-20 bg-white border-y border-emerald-50 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 space-y-2">
            <span className="text-[#128C7E] font-extrabold text-xs sm:text-sm uppercase tracking-widest">3 Simple Steps</span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-gray-900">How does Vendira work?</h2>
            <p className="text-base sm:text-lg text-gray-500">Go from sign up to your first online sale in less than 5 minutes.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-5 sm:gap-8">
            <div className="p-5 sm:p-6 rounded-2xl bg-[#F4FBF7] border border-emerald-50">
              <div className="bg-emerald-100 text-[#128C7E] w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl mb-5 sm:mb-6 shadow-sm">1</div>
              <h3 className="text-lg sm:text-xl font-extrabold mb-2 text-gray-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>Quick Registration</span>
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                Create an account, name your business, and get your own custom URL link (e.g. <span className="font-mono text-[#128C7E] font-semibold text-xs bg-emerald-50 px-1 rounded break-all">vendira.com/store/yourbrand</span>) that’s yours forever.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-[#F4FBF7] border border-emerald-50">
              <div className="bg-emerald-100 text-[#128C7E] w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl mb-5 sm:mb-6 shadow-sm">2</div>
              <h3 className="text-lg sm:text-xl font-extrabold mb-2 text-gray-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>Upload Your Items</span>
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                Add your product images, descriptions, sizes, colors, and prices using our intuitive, zero-code vendor dashboard. We format everything automatically.
              </p>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-[#F4FBF7] border border-emerald-50">
              <div className="bg-emerald-100 text-[#128C7E] w-12 h-12 rounded-xl flex items-center justify-center font-black text-xl mb-5 sm:mb-6 shadow-sm">3</div>
              <h3 className="text-lg sm:text-xl font-extrabold mb-2 text-gray-900 flex items-center gap-2">
                <Share2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                <span>Share & Receive Orders</span>
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm">
                Put your catalogue link in your Instagram bio, TikTok, or WhatsApp status. Customers choose what they want, and click to send a perfectly pre-filled message straight to your phone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="scroll-mt-20 py-14 sm:py-20 bg-emerald-50/20 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-16 space-y-2">
            <span className="text-[#128C7E] font-extrabold text-xs sm:text-sm uppercase tracking-widest">Platform Features</span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-gray-900">Why sell on Vendira?</h2>
            <p className="text-base sm:text-lg text-gray-500">Traditional web stores are too complex. Social selling doesn't have to be.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
            <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-emerald-50">
              <div className="bg-emerald-100/50 w-12 h-12 rounded-lg flex items-center justify-center text-[#128C7E] mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold mb-2 text-gray-900">Immediate WhatsApp Connection</h4>
              <p className="text-gray-600 text-sm leading-relaxed">No shopping carts get abandoned in an unknown system. Every checkout attempts directly links straight into your DM with fully structured user intents.</p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-emerald-50">
              <div className="bg-emerald-100/50 w-12 h-12 rounded-lg flex items-center justify-center text-[#128C7E] mb-4">
                <Smartphone className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold mb-2 text-gray-900">Super-Fast Mobile Catalogue</h4>
              <p className="text-gray-600 text-sm leading-relaxed">Most buyers shop from their phones. Vendira catalogues load in less than 1.5 seconds, even on patchy, low-bandwidth internet.</p>
            </div>

            <div className="bg-white p-5 sm:p-6 rounded-2xl shadow-sm border border-emerald-50 sm:col-span-2 lg:col-span-1">
              <div className="bg-emerald-100/50 w-12 h-12 rounded-lg flex items-center justify-center text-[#128C7E] mb-4">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-bold mb-2 text-gray-900">Customer Confidence</h4>
              <p className="text-gray-600 text-sm leading-relaxed">A structured, polished store with prices publicly listed boosts buyer trust, reducing friction and securing more upfront sales.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="scroll-mt-20 py-14 sm:py-20 bg-white border-t border-emerald-50 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <span className="text-[#128C7E] font-extrabold text-xs sm:text-sm uppercase tracking-widest">Contact Us</span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-gray-900 leading-tight">
              Need help setting up your shop?
            </h2>
            <p className="text-base text-gray-600 leading-relaxed">
              Whether you have a question about store setup, want to report an issue, or just want to share feedback, reach out and we’ll be glad to help.
            </p>

            {(supportEmail || cleanWhatsapp) && (
              <div className="pt-2 space-y-3">
                {supportEmail && (
                  <a
                    href={`mailto:${supportEmail}`}
                    className="flex items-center gap-3 p-4 rounded-2xl bg-[#F4FBF7] border border-emerald-100 hover:border-[#128C7E] transition-colors"
                  >
                    <div className="bg-emerald-100 text-[#128C7E] p-2.5 rounded-xl flex-shrink-0">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Email Support</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{supportEmail}</p>
                    </div>
                  </a>
                )}

                {cleanWhatsapp && (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-4 rounded-2xl bg-[#F4FBF7] border border-emerald-100 hover:border-[#25D366] transition-colors"
                  >
                    <div className="bg-emerald-100 text-[#128C7E] p-2.5 rounded-xl flex-shrink-0">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500">WhatsApp Chat</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{supportWhatsapp}</p>
                    </div>
                  </a>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              className="bg-[#F4FBF7] p-6 sm:p-8 rounded-3xl border border-emerald-100 shadow-sm space-y-5"
            >
              {contactStatus.text && (
                <div
                  className={`p-3.5 rounded-xl border text-sm font-medium flex items-start gap-2.5 ${
                    contactStatus.type === 'success'
                      ? 'bg-emerald-50 border-emerald-200 text-[#075E54]'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  {contactStatus.type === 'success' ? (
                    <CheckCircle2 className="w-5 h-5 text-[#25D366] flex-shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                  )}
                  <span>{contactStatus.text}</span>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-bold text-gray-800 mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    required
                    value={contactForm.name}
                    onChange={handleContactChange}
                    placeholder="Jane Doe"
                    className="w-full px-4 py-3 bg-white border border-emerald-100 rounded-xl focus:ring-2 focus:ring-[#128C7E] focus:border-transparent outline-none text-sm transition"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-bold text-gray-800 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    required
                    value={contactForm.email}
                    onChange={handleContactChange}
                    placeholder="you@example.com"
                    className="w-full px-4 py-3 bg-white border border-emerald-100 rounded-xl focus:ring-2 focus:ring-[#128C7E] focus:border-transparent outline-none text-sm transition"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-bold text-gray-800 mb-1.5">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  required
                  rows={4}
                  value={contactForm.message}
                  onChange={handleContactChange}
                  placeholder="Tell us how we can help..."
                  className="w-full px-4 py-3 bg-white border border-emerald-100 rounded-xl focus:ring-2 focus:ring-[#128C7E] focus:border-transparent outline-none text-sm resize-none transition"
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#128C7E] hover:bg-[#075E54] text-white font-bold px-7 py-3.5 rounded-full transition shadow-md hover:shadow-lg cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#075E54] text-white py-12 sm:py-16 px-4 sm:px-6 text-center">
        <div className="max-w-2xl mx-auto space-y-5 sm:space-y-6">
          <h2 className="text-2xl sm:text-3xl md:text-5xl font-black">Join thousands of smart vendors selling on WhatsApp.</h2>
          <p className="text-emerald-100 max-w-md mx-auto text-sm md:text-base">No card details required. Create your catalog today and take the stress out of status selling.</p>
          <Link to="/register" className="inline-block bg-[#25D366] hover:bg-emerald-500 text-white px-8 sm:px-10 py-4 sm:py-5 rounded-full text-base sm:text-lg font-black tracking-wide shadow-lg hover:shadow-xl transition-all">
            Get Started Free
          </Link>
        </div>
      </section>

      <footer className="bg-white border-t border-gray-100 py-8 sm:py-10 px-4 text-center text-xs font-semibold text-gray-400">
        <p>&copy; {new Date().getFullYear()} Vendira. Stop Status Spams. Start Selling.</p>
      </footer>

    </div>
  );
};

export default Home;
