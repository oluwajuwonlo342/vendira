import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  MessageCircle,
  ShoppingBag,
  Store as StoreIcon,
  Search,
  X,
  ChevronRight,
  Star,
  AlertCircle,
  MapPin,
  CornerDownRight,
  Maximize2,
  Play,
} from 'lucide-react';
import api from '../api/axios';
import { formatMoney } from '../utils/money';
import { normalizeWhatsapp, buildWhatsAppUrl } from '../utils/whatsapp';
import { videoPoster } from '../utils/video';
import { lockScroll, unlockScroll } from '../utils/scrollLock';
import { getBrandTheme } from '../utils/brandTheme';
import WhatsAppButton from '../components/WhatsAppButton';
import StoreLocation from '../components/StoreLocation';
import ImageLightbox from '../components/ImageLightbox';
import ProductVideo from '../components/ProductVideo';
import SocialFooter from '../components/SocialFooter';
import StorefrontPreloader from '../components/StorefrontPreloader';

const MODAL_LOCK_KEY = 'product-modal';

const getOptions = (value) => {
  if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
  if (value === null || value === undefined) return [];
  return String(value).split(',').map((s) => s.trim()).filter(Boolean);
};

const getCategoryName = (cat) => {
  if (!cat) return 'Uncategorized';
  return typeof cat === 'object' ? (cat.name || 'Uncategorized') : 'Uncategorized';
};

const getProductStock = (product) => {
  const raw = product?.stock;
  const hasValue = raw !== null && raw !== undefined && String(raw).trim() !== '';
  const parsed = hasValue ? Number(raw) : NaN;
  const tracksStock = hasValue && Number.isFinite(parsed);
  const count = tracksStock ? Math.max(0, Math.floor(parsed)) : null;
  const outOfStock =
    (tracksStock && count === 0) ||
    product?.status === 'out_of_stock' ||
    product?.status === 'sold_out';
  return { tracksStock, count, outOfStock };
};

const averageRating = (reviews) => {
  const list = Array.isArray(reviews) ? reviews : [];
  return list.length ? list.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / list.length : 0;
};

const recordViewOnce = (productId) => {
  if (!productId) return;
  const key = `vendira_viewed_${productId}`;
  try {
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
  } catch {
    // sessionStorage unavailable: record anyway
  }
  api.post(`/products/${productId}/view`).catch(() => {});
};

const ProductThumb = ({ src, alt, outOfStock = false }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <ShoppingBag
        className={`w-10 h-10 sm:w-12 sm:h-12 ${outOfStock ? 'text-gray-300/70' : 'text-gray-300'}`}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover transition-transform ${
        outOfStock ? 'grayscale-[55%] opacity-70' : 'group-hover:scale-105'
      }`}
    />
  );
};

const Storefront = () => {
  const { storeSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [storeLogoFailed, setStoreLogoFailed] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedVariations, setSelectedVariations] = useState({});
  const [activeImage, setActiveImage] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [linkNotice, setLinkNotice] = useState('');
  const handledLink = useRef(null);
  const modalScrollRef = useRef(null);

  const lightboxOpenRef = useRef(false);
  lightboxOpenRef.current = lightboxOpen;

  const [feedbackData, setFeedbackData] = useState({ customerName: '', rating: 5, comment: '' });
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  const theme = useMemo(() => getBrandTheme(store?.brandColor), [store?.brandColor]);
  const currency = store?.currency || 'NGN';
  const money = (amount) => formatMoney(amount, currency);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  useEffect(() => {
    let active = true;

    window.scrollTo(0, 0);
    setStore(null);
    setProducts([]);
    setLoading(true);
    setError('');
    setPreloaderDone(false);
    setStoreLogoFailed(false);
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedProduct(null);
    setLightboxOpen(false);
    setLinkNotice('');
    handledLink.current = null;

    const fetchStorefrontData = async () => {
      try {
        const storeRes = await api.get(`/stores/slug/${storeSlug}`);
        const storeData = storeRes.data?.data?.store;
        if (!active) return;

        if (!storeData?._id) {
          setError('Store not found or is currently unavailable.');
          return;
        }
        setStore(storeData);

        try {
          const productsRes = await api.get(`/products/store/${storeData._id}`);
          if (!active) return;
          setProducts(Array.isArray(productsRes.data?.data?.products) ? productsRes.data.data.products : []);
        } catch {
          if (active) setProducts([]);
        }
      } catch (err) {
        if (!active) return;
        setError(err.response?.data?.error || 'Store not found or is currently unavailable.');
      } finally {
        if (active) setLoading(false);
      }
    };

    if (storeSlug) fetchStorefrontData();
    else setLoading(false);

    return () => {
      active = false;
    };
  }, [storeSlug]);

  const productLink = (product) => `${window.location.origin}/store/${store?.slug || storeSlug}?product=${product._id}`;

  const handleOpenProduct = (product, { updateUrl = true } = {}) => {
    if (!product || getProductStock(product).outOfStock) return;

    handledLink.current = product._id;
    setSelectedProduct(product);
    setActiveImage(0);
    setLightboxOpen(false);
    setFeedbackMsg({ type: '', text: '' });
    setFeedbackData({ customerName: '', rating: 5, comment: '' });

    const defaults = {};
    (product.attributes || []).forEach((attr) => {
      const options = getOptions(attr.value);
      if (options.length > 0) defaults[attr.name] = options[0];
    });
    setSelectedVariations(defaults);

    if (updateUrl) setSearchParams({ product: product._id }, { replace: true });
    recordViewOnce(product._id);

    if (modalScrollRef.current) modalScrollRef.current.scrollTop = 0;
  };

  const handleCloseModal = () => {
    setLightboxOpen(false);
    setSelectedProduct(null);
    setSelectedVariations({});
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    const wanted = searchParams.get('product');
    if (loading || !preloaderDone || !store || !wanted || handledLink.current === wanted) return;
    handledLink.current = wanted;

    const match = products.find((p) => p._id === wanted);
    if (match && getProductStock(match).outOfStock) {
      setLinkNotice(`"${match.name}" is currently out of stock, but you can browse the rest of this store.`);
      setSearchParams({}, { replace: true });
    } else if (match) {
      handleOpenProduct(match, { updateUrl: false });
    } else {
      setLinkNotice("That product isn't available any more, but you can browse the rest of this store.");
      setSearchParams({}, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, preloaderDone, store, products, searchParams]);

  useEffect(() => {
    if (!selectedProduct) {
      unlockScroll(MODAL_LOCK_KEY);
      return;
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !lightboxOpenRef.current) handleCloseModal();
    };
    document.addEventListener('keydown', onKeyDown);
    lockScroll(MODAL_LOCK_KEY);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      unlockScroll(MODAL_LOCK_KEY);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProduct]);

  const updateVariation = (name, value) => {
    setSelectedVariations((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setSubmittingFeedback(true);
    setFeedbackMsg({ type: '', text: '' });

    try {
      const res = await api.post(`/products/${selectedProduct._id}/feedback`, {
        ...feedbackData,
        rating: Number(feedbackData.rating),
      });

      const newReview = res.data?.data?.review;
      if (newReview) {
        const updatedProduct = {
          ...selectedProduct,
          reviews: [...(selectedProduct.reviews || []), newReview],
        };
        setSelectedProduct(updatedProduct);
        setProducts((prev) => prev.map((p) => (p._id === updatedProduct._id ? updatedProduct : p)));
      }

      setFeedbackMsg({ type: 'success', text: 'Thank you for your feedback!' });
      setFeedbackData({ customerName: '', rating: 5, comment: '' });
    } catch (err) {
      setFeedbackMsg({
        type: 'error',
        text: err.response?.data?.error || 'Failed to submit feedback. Please try again.',
      });
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const renderStars = (rating) =>
    [...Array(5)].map((_, index) => (
      <Star
        key={index}
        className={`w-4 h-4 ${index < Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
      />
    ));

  const categories = useMemo(() => {
    const cats = products.map((p) => getCategoryName(p.category));
    return ['All', ...new Set(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catName = getCategoryName(p.category);
      const matchesSearch =
        !q || (p.name || '').toLowerCase().includes(q) || catName.toLowerCase().includes(q);
      const matchesCategory = selectedCategory === 'All' || catName === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, selectedCategory]);

  if (!loading && (error || !store)) {
    return (
      <div className="min-h-screen min-h-[100dvh] flex flex-col items-center justify-center text-center px-4">
        <StoreIcon className="w-12 h-12 text-gray-300 mb-3" />
        <h1 className="text-xl font-bold text-gray-900">Store not found</h1>
        <p className="text-gray-500 mt-1">{error || 'This store is unavailable.'}</p>
      </div>
    );
  }

  const modalImages = Array.isArray(selectedProduct?.images) ? selectedProduct.images : [];
  const modalVideoUrl = selectedProduct?.video?.url || '';
  const videoIndex = modalVideoUrl ? modalImages.length : -1;
  const mediaCount = modalImages.length + (modalVideoUrl ? 1 : 0);
  const currentMedia = Math.min(activeImage, Math.max(mediaCount - 1, 0));
  const showingVideo = Boolean(modalVideoUrl) && currentMedia === videoIndex;

  const modalReviews = Array.isArray(selectedProduct?.reviews) ? selectedProduct.reviews : [];
  const modalAverage = averageRating(modalReviews);
  const modalStock = selectedProduct
    ? getProductStock(selectedProduct)
    : { tracksStock: false, count: null, outOfStock: false };

  const storeName = store?.name || store?.businessName || '';
  const place = [store?.location?.city, store?.location?.state].filter(Boolean).join(', ');
  const hasPhysicalShop = Boolean(store?.hasPhysicalStore) && Boolean(store?.location?.address);

  const sellerDigits = store ? (store.whatsappDigits ?? normalizeWhatsapp(store.whatsappNumber)) : '';
  const contactUrl = sellerDigits && store
    ? buildWhatsAppUrl(
        sellerDigits,
        `Hello, I found your store (${storeName}) on Vendira and would like to ask a question.\n\nStore link: ${window.location.origin}/store/${store.slug}`
      )
    : null;

  return (
    <div
      style={theme.cssVars}
      className="min-h-screen min-h-[100dvh] flex flex-col bg-[#F8FAFC] font-sans relative overflow-x-clip"
    >
      {/* VENDOR-AWARE PRELOADER */}
      <StorefrontPreloader
        key={storeSlug}
        storeSlug={storeSlug}
        loading={loading}
        store={store}
        products={products}
        oncePerSession={true}
        showcaseMs={3800}
        onComplete={handlePreloaderComplete}
      />

      {/* Quick spinner fallback for returning visitors */}
      {loading && preloaderDone && (
        <div className="min-h-screen min-h-[100dvh] bg-gray-50 flex items-center justify-center">
          <div
            className="w-12 h-12 border-4 rounded-full animate-spin"
            style={{ borderColor: theme.accent, borderTopColor: 'transparent' }}
          />
        </div>
      )}

      {!loading && store && (
        <>
          {/* STORE HEADER */}
          <div className="bg-white pb-6 sm:pb-8 shadow-sm">
            <div
              className="h-36 sm:h-56 w-full relative overflow-hidden"
              style={
                store.coverImage?.url
                  ? {
                      backgroundImage: `url(${store.coverImage.url})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }
                  : {
                      background: `linear-gradient(135deg, ${theme.dark} 0%, ${theme.primary} 55%, ${theme.accent} 100%)`,
                    }
              }
            >
              <div className="absolute inset-0 bg-black/20"></div>
            </div>

            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative -mt-14 sm:-mt-24">
              <div className="bg-white rounded-3xl shadow-lg p-5 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-6 border border-gray-100">
                <div className="w-20 h-20 sm:w-32 sm:h-32 rounded-2xl bg-gray-50 border-4 border-white shadow-sm flex-shrink-0 flex items-center justify-center overflow-hidden z-10">
                  {store.logo?.url && !storeLogoFailed ? (
                    <img
                      src={store.logo.url}
                      alt={storeName}
                      onError={() => setStoreLogoFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <StoreIcon className="w-10 h-10 sm:w-12 sm:h-12 text-gray-300" />
                  )}
                </div>
                <div className="flex-1 min-w-0 sm:mt-4 z-10">
                  <h1 className="text-xl sm:text-3xl font-black text-gray-900 break-words">{storeName}</h1>
                  {store.description && (
                    <p className="text-gray-600 mt-2 text-sm sm:text-base leading-relaxed max-w-2xl break-words">
                      {store.description}
                    </p>
                  )}
                  {place && (
                    <p className="inline-flex items-center text-xs font-semibold bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full mt-3">
                      <MapPin className="w-3 h-3 mr-1" style={{ color: theme.text }} /> {place}
                    </p>
                  )}
                </div>
                <div className="sm:mt-6 sm:ml-auto w-full sm:w-auto z-10">
                  {contactUrl ? (
                    <a
                      href={contactUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto flex items-center justify-center px-6 py-3.5 font-bold rounded-xl shadow-sm transition-all hover:opacity-90"
                      style={{ backgroundColor: theme.primary, color: theme.contrast }}
                    >
                      <MessageCircle className="w-5 h-5 mr-2" style={{ color: theme.accent }} /> Contact Seller
                    </a>
                  ) : (
                    <p className="text-xs text-gray-400 bg-gray-50 border border-dashed border-gray-200 rounded-xl px-4 py-3">
                      WhatsApp not available for this store yet
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* PRODUCT CATALOGUE */}
          <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 sm:mt-10 pb-16 sm:pb-20">
            {linkNotice && (
              <div role="status" className="mb-5 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5">
                <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-amber-900 flex-1">{linkNotice}</p>
                <button onClick={() => setLinkNotice('')} aria-label="Dismiss" className="text-amber-700 hover:text-amber-900">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {hasPhysicalShop && <StoreLocation store={store} />}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-5 sm:mb-6 gap-3 sm:gap-4">
              <div className="flex items-center flex-wrap gap-y-2">
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6 mr-2" style={{ color: theme.text }} />
                <h2 className="text-lg sm:text-2xl font-bold text-gray-900">Available Products</h2>
                <span
                  className="ml-3 text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
                  style={{ backgroundColor: theme.soft, color: theme.text }}
                >
                  {filteredProducts.length} Items
                </span>
              </div>
              <div className="relative w-full sm:w-72">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="search"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-9 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)] text-base sm:text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {categories.length > 2 && (
              <div
                className="flex overflow-x-auto pb-3 mb-3 gap-2 -mx-4 px-4 sm:mx-0 sm:px-0"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      style={
                        active
                          ? {
                              backgroundColor: theme.primary,
                              borderColor: theme.primary,
                              color: theme.contrast,
                            }
                          : undefined
                      }
                      className={`whitespace-nowrap flex-shrink-0 px-4 sm:px-5 py-2 rounded-full text-sm font-bold transition-all border ${
                        active
                          ? 'shadow-sm'
                          : 'bg-white border-gray-200 text-gray-600 hover:border-[var(--brand)] hover:text-[var(--brand-text)]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            )}

            {filteredProducts.length === 0 ? (
              <div className="text-center py-10 sm:py-12 px-4 bg-white rounded-2xl border border-gray-100 mt-4">
                <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-900">
                  {products.length === 0 ? 'No products yet' : 'No products found'}
                </h3>
                <p className="text-gray-500 text-sm sm:text-base">
                  {products.length === 0
                    ? 'This store is still adding its products. Please check back soon.'
                    : 'Try adjusting your search or selecting a different category.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
                {filteredProducts.map((p) => {
                  const { tracksStock, count, outOfStock } = getProductStock(p);

                  return (
                    <div
                      key={p._id}
                      role={outOfStock ? undefined : 'button'}
                      tabIndex={outOfStock ? undefined : 0}
                      aria-disabled={outOfStock || undefined}
                      aria-label={outOfStock ? `${p.name} - Out of stock` : p.name}
                      onClick={outOfStock ? undefined : () => handleOpenProduct(p)}
                      onKeyDown={
                        outOfStock
                          ? undefined
                          : (e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleOpenProduct(p);
                              }
                            }
                      }
                      className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 flex flex-col min-w-0 transition-all ${
                        outOfStock
                          ? 'cursor-not-allowed select-none'
                          : 'hover:shadow-lg group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]'
                      }`}
                    >
                      <div className="aspect-square bg-gray-50 relative overflow-hidden flex items-center justify-center">
                        <ProductThumb
                          key={p.images?.[0]?.url || 'no-img'}
                          src={p.images?.[0]?.url}
                          alt={p.name}
                          outOfStock={outOfStock}
                        />

                        {outOfStock && (
                          <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-900/35 pointer-events-none select-none">
                            <span className="-rotate-12 border-2 border-white/90 bg-red-600/90 text-white text-[10px] sm:text-xs font-black uppercase tracking-widest px-2.5 sm:px-3.5 py-1 rounded-md shadow-lg whitespace-nowrap">
                              Out of Stock
                            </span>
                          </div>
                        )}

                        {!outOfStock && (p.status === 'limited' || (tracksStock && count <= 5)) && (
                          <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">
                            {tracksStock && count <= 5 ? `Only ${count} left` : 'Limited stock'}
                          </span>
                        )}

                        {!outOfStock && p.video?.url && (
                          <span className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full" title="Has a video">
                            <Play className="w-3 h-3 fill-white" />
                            <span className="sr-only">Has a video</span>
                          </span>
                        )}
                      </div>

                      <div className={`p-3 sm:p-5 flex flex-col flex-1 min-w-0 ${outOfStock ? 'opacity-70' : ''}`}>
                        <h3 className={`font-semibold text-sm sm:text-base leading-tight mb-1 truncate ${outOfStock ? 'text-gray-500' : 'text-gray-900'}`}>
                          {p.name}
                        </h3>

                        {p.reviews?.length > 0 && (
                          <div className="flex items-center mb-2">
                            <Star className={`w-3 h-3 mr-1 ${outOfStock ? 'text-gray-300 fill-gray-300' : 'text-yellow-400 fill-yellow-400'}`} />
                            <span className="text-xs text-gray-500 font-medium">
                              {averageRating(p.reviews).toFixed(1)} ({p.reviews.length})
                            </span>
                          </div>
                        )}

                        <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-gray-50">
                          <p
                            className={`text-base sm:text-lg font-black truncate ${outOfStock ? 'text-gray-400' : ''}`}
                            style={outOfStock ? undefined : { color: theme.text }}
                          >
                            {money(p.price)}
                          </p>
                          {outOfStock ? (
                            <span className="text-[10px] sm:text-xs font-bold text-red-500 uppercase tracking-wide flex-shrink-0">
                              Sold out
                            </span>
                          ) : (
                            <div className="hidden sm:block bg-gray-50 p-1.5 rounded-lg text-gray-400 group-hover:bg-[var(--brand)] group-hover:text-[var(--brand-contrast)] transition-colors flex-shrink-0">
                              <ChevronRight className="w-4 h-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <SocialFooter links={store.socialLinks} storeName={storeName} />
        </>
      )}

      {/* PRODUCT MODAL */}
      {selectedProduct && store && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-6 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCloseModal}></div>

          <div className="relative bg-white w-full sm:max-w-4xl rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] sm:max-h-[90dvh] flex flex-col overflow-hidden">
            <button
              onClick={handleCloseModal}
              aria-label="Close"
              className="absolute top-3 right-3 z-20 bg-white/90 text-gray-800 p-2 rounded-full shadow-md hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div
              ref={modalScrollRef}
              className="flex flex-col md:flex-row flex-1 min-h-0 overflow-y-auto overflow-x-hidden md:overflow-hidden overscroll-contain"
            >
              {/* Gallery */}
              <div className="w-full md:w-1/2 bg-gray-50 flex flex-col flex-shrink-0 md:min-h-0 md:overflow-hidden">
                <div className="h-64 sm:h-80 md:h-auto md:flex-1 md:min-h-[20rem] flex items-center justify-center overflow-hidden">
                  {mediaCount === 0 ? (
                    <ShoppingBag className="w-20 h-20 text-gray-300" />
                  ) : showingVideo ? (
                    <ProductVideo
                      url={modalVideoUrl}
                      title={`${selectedProduct.name} video`}
                      className="w-full h-full bg-black"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLightboxOpen(true)}
                      aria-label="View full size photo"
                      className="relative w-full h-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--brand)]"
                    >
                      <img
                        src={modalImages[currentMedia]?.url}
                        alt={selectedProduct.name}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-3 left-3 flex items-center gap-1.5 bg-black/60 text-white text-xs font-semibold px-2.5 py-1.5 rounded-full pointer-events-none">
                        <Maximize2 className="w-3.5 h-3.5" />
                        {modalImages.length > 1 ? `${currentMedia + 1}/${modalImages.length}` : 'Tap to enlarge'}
                        {modalImages.length > 1 && <span className="hidden sm:inline">· Click to enlarge</span>}
                      </span>
                    </button>
                  )}
                </div>

                {mediaCount > 1 && (
                  <div className="flex gap-2 p-3 overflow-x-auto bg-white border-t border-gray-100 flex-shrink-0">
                    {modalImages.map((img, i) => (
                      <button
                        key={img.public_id || i}
                        onClick={() => setActiveImage(i)}
                        aria-label={`Show photo ${i + 1}`}
                        style={{ borderColor: i === currentMedia ? theme.primary : 'transparent' }}
                        className="w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden border-2"
                      >
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}

                    {modalVideoUrl && (
                      <button
                        onClick={() => setActiveImage(videoIndex)}
                        aria-label="Play product video"
                        style={{ borderColor: showingVideo ? theme.primary : 'transparent' }}
                        className="relative w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden border-2 bg-gray-900"
                      >
                        {videoPoster(modalVideoUrl) && (
                          <img
                            src={videoPoster(modalVideoUrl)}
                            alt=""
                            className="w-full h-full object-cover"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <Play className="w-5 h-5 text-white fill-white" />
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="w-full md:w-1/2 p-5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:min-h-0 md:overflow-y-auto overscroll-contain flex flex-col bg-white min-w-0">
                <span
                  className="text-xs font-bold uppercase tracking-wider mb-2 block"
                  style={{ color: theme.text }}
                >
                  {getCategoryName(selectedProduct.category)}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-gray-900 leading-tight mb-2 break-words">
                  {selectedProduct.name}
                </h2>

                {modalReviews.length > 0 && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="flex">{renderStars(modalAverage)}</div>
                    <span className="text-sm text-gray-500">{modalAverage.toFixed(1)} ({modalReviews.length})</span>
                  </div>
                )}

                <p
                  className={`text-2xl sm:text-3xl font-black ${modalStock.tracksStock ? 'mb-2' : 'mb-5 sm:mb-6'}`}
                  style={{ color: theme.text }}
                >
                  {money(selectedProduct.price)}
                </p>

                {modalStock.tracksStock && (
                  <div className="mb-5 sm:mb-6">
                    <span
                      className={`inline-flex items-center text-xs font-bold px-2.5 py-1 rounded-full border ${
                        modalStock.count <= 5 ? 'bg-amber-50 text-amber-700 border-amber-200' : ''
                      }`}
                      style={
                        modalStock.count <= 5
                          ? undefined
                          : {
                              backgroundColor: theme.soft,
                              color: theme.text,
                              borderColor: theme.softBorder,
                            }
                      }
                    >
                      {modalStock.count <= 5
                        ? `Only ${modalStock.count} left in stock`
                        : `${modalStock.count} in stock`}
                    </span>
                  </div>
                )}

                {selectedProduct.description && (
                  <div className="mb-5 sm:mb-6">
                    <h4 className="text-sm font-bold text-gray-900 mb-2">Description</h4>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line break-words">
                      {selectedProduct.description}
                    </p>
                  </div>
                )}

                {selectedProduct.attributes?.length > 0 && (
                  <div className="space-y-4 mb-5 sm:mb-6 pb-5 sm:pb-6 border-b border-gray-100">
                    {selectedProduct.attributes.map((attr, idx) => {
                      const options = getOptions(attr.value);
                      if (options.length === 0) return null;
                      return (
                        <div key={idx}>
                          <h4 className="text-sm font-bold text-gray-900 mb-2">{attr.name}</h4>
                          <div className="flex flex-wrap gap-2">
                            {options.map((opt, i) => {
                              const active = selectedVariations[attr.name] === opt;
                              return (
                                <button
                                  key={i}
                                  onClick={() => updateVariation(attr.name, opt)}
                                  style={
                                    active
                                      ? {
                                          backgroundColor: theme.primary,
                                          borderColor: theme.primary,
                                          color: theme.contrast,
                                        }
                                      : undefined
                                  }
                                  className={`px-4 py-2.5 sm:py-2 text-sm font-semibold rounded-xl border transition-all ${
                                    active
                                      ? 'shadow-sm'
                                      : 'bg-white border-gray-200 text-gray-700 hover:border-[var(--brand)]'
                                  }`}
                                >
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Sticky bottom CTA on phones */}
                <div className="sticky bottom-0 z-10 -mx-5 sm:-mx-8 px-5 sm:px-8 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white/95 backdrop-blur border-t border-gray-100 shadow-[0_-6px_12px_-8px_rgba(0,0,0,0.15)] mb-6 md:static md:mx-0 md:px-0 md:pt-0 md:pb-0 md:border-0 md:shadow-none md:bg-transparent md:backdrop-blur-none md:mb-8">
                  <WhatsAppButton
                    store={store}
                    product={selectedProduct}
                    variations={selectedVariations}
                    productLink={productLink(selectedProduct)}
                  />
                </div>

                {/* REVIEWS */}
                <div className="pt-5 sm:pt-6 border-t border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    Customer Reviews <span className="ml-2 bg-gray-100 text-gray-600 text-xs px-2 py-0.5 rounded-full">{modalReviews.length}</span>
                  </h3>

                  <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
                    {modalReviews.length === 0 ? (
                      <p className="text-sm text-gray-500 italic">No reviews yet. Be the first to leave feedback!</p>
                    ) : (
                      modalReviews.map((rev, i) => (
                        <div key={rev._id || i} className="bg-gray-50 rounded-xl p-3 sm:p-4 border border-gray-100">
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-bold text-gray-800 text-sm truncate">{rev.customerName}</span>
                            <div className="flex flex-shrink-0">{renderStars(rev.rating)}</div>
                          </div>
                          <p className="text-gray-600 text-sm break-words">{rev.comment}</p>

                          {rev.reply?.message && (
                            <div
                              className="mt-3 ml-2 sm:ml-4 pl-3 border-l-2 bg-white rounded-r-lg py-2 pr-3"
                              style={{ borderLeftColor: theme.primary }}
                            >
                              <p className="text-xs font-bold flex items-center" style={{ color: theme.text }}>
                                <CornerDownRight className="w-3.5 h-3.5 mr-1 flex-shrink-0" /> Reply from {storeName}
                              </p>
                              <p className="text-sm text-gray-700 mt-1 whitespace-pre-line break-words">{rev.reply.message}</p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>

                  <div className="bg-white border border-gray-200 rounded-xl p-4 sm:p-5 shadow-sm">
                    <h4 className="font-bold text-gray-800 text-sm mb-4">Leave Feedback</h4>
                    {feedbackMsg.text && (
                      <p
                        className={`text-sm font-semibold mb-3 ${feedbackMsg.type === 'error' ? 'text-red-500' : ''}`}
                        style={feedbackMsg.type === 'success' ? { color: theme.text } : undefined}
                      >
                        {feedbackMsg.text}
                      </p>
                    )}

                    <form onSubmit={handleSubmitFeedback} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Your Name"
                        required
                        maxLength={60}
                        autoComplete="name"
                        value={feedbackData.customerName}
                        onChange={(e) => setFeedbackData({ ...feedbackData, customerName: e.target.value })}
                        className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)]"
                      />
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 font-medium flex-shrink-0">Rating:</span>
                        <select
                          value={feedbackData.rating}
                          onChange={(e) => setFeedbackData({ ...feedbackData, rating: Number(e.target.value) })}
                          className="flex-1 sm:flex-none min-w-0 px-2 py-2 sm:py-1 border border-gray-300 rounded-lg text-base sm:text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--brand)]"
                        >
                          <option value={5}>5 Stars - Excellent</option>
                          <option value={4}>4 Stars - Very Good</option>
                          <option value={3}>3 Stars - Good</option>
                          <option value={2}>2 Stars - Fair</option>
                          <option value={1}>1 Star - Poor</option>
                        </select>
                      </div>
                      <textarea
                        placeholder="Write your review here..."
                        required
                        rows="3"
                        maxLength={1000}
                        value={feedbackData.comment}
                        onChange={(e) => setFeedbackData({ ...feedbackData, comment: e.target.value })}
                        className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] focus:border-[var(--brand)]"
                      />
                      <button
                        type="submit"
                        disabled={submittingFeedback}
                        className="w-full py-3 sm:py-2 rounded-lg font-bold text-sm hover:opacity-90 disabled:opacity-70 transition-opacity"
                        style={{ backgroundColor: theme.primary, color: theme.contrast }}
                      >
                        {submittingFeedback ? 'Submitting...' : 'Submit Review'}
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN PHOTO VIEWER */}
      {selectedProduct && lightboxOpen && modalImages.length > 0 && (
        <ImageLightbox
          images={modalImages}
          index={Math.min(activeImage, modalImages.length - 1)}
          onIndexChange={setActiveImage}
          onClose={() => setLightboxOpen(false)}
          alt={selectedProduct.name}
        />
      )}
    </div>
  );
};

export default Storefront;
