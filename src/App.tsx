import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { OwnerLoginView } from './components/OwnerLoginView';
import { ProductCatalog, type CatalogFilter } from './components/ProductCatalog';
import { StoreFooter } from './components/StoreFooter';
import { StoreHeader } from './components/StoreHeader';
import { StoreHero } from './components/StoreHero';
import {
  SeasonalGreetingBanner,
  SeasonalPageCanvas,
  SeasonalSectionDivider,
} from './components/SeasonalDecorations';
import { TrackOrderModal } from './components/TrackOrderModal';
import { INITIAL_SEED_STATE } from './lib/seedData';
import {
  getSeasonalThemeOption,
  normalizeSeasonalConfig,
  normalizeSeasonalTheme,
  type SeasonalDecorationConfig,
  type SeasonalThemeId,
} from './lib/seasonalTheme';
import { isProductOutOfStock } from './lib/storeLogic';
import { storeRepository } from './services/storeRepository';
import type { CartItem, Product, StoreSettings } from './types/store';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hash === '#admin' ||
    window.location.pathname === '/admin' ||
    window.location.pathname === '/admin/'
  );
}

export default function App() {
  const [adminMode, setAdminMode] = useState<boolean>(() => isAdminLocation());
  const [checkingSession, setCheckingSession] = useState<boolean>(() => isAdminLocation());
  const [ownerAuthenticated, setOwnerAuthenticated] = useState(false);
  const [needsOwnerSetup, setNeedsOwnerSetup] = useState(false);

  // Public Storefront State
  const [products, setProducts] = useState<Product[]>(INITIAL_SEED_STATE.products);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SEED_STATE.settings);
  const [loadingStore, setLoadingStore] = useState(true);
  const [catalogFilter, setCatalogFilter] = useState<CatalogFilter>('all');

  // Cart & Modals State
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [trackInitialNumber, setTrackInitialNumber] = useState('');
  const [addedNotice, setAddedNotice] = useState<string | null>(null);
  const [trialSeasonal, setTrialSeasonal] = useState<{
    theme: SeasonalThemeId;
    config: SeasonalDecorationConfig;
  } | null>(null);
  const [committingTrial, setCommittingTrial] = useState(false);

  const loadStorefront = useCallback(async () => {
    try {
      const data = await storeRepository.getStorefront();
      setProducts(data.products);
      setSettings(data.settings);
      setCartItems((prev) =>
        prev
          .map((item) => {
            const latest = data.products.find((p) => p.id === item.product.id);
            return latest ? { ...item, product: latest } : null;
          })
          .filter((item): item is CartItem => item !== null)
      );
    } catch {
      // Keep initial seed fallback if transient error
    } finally {
      setLoadingStore(false);
    }
  }, []);

  useEffect(() => {
    loadStorefront();

    // Increment live store visits counter once per browser session when browsing storefront
    if (!isAdminLocation() && !sessionStorage.getItem('lazord_visit_recorded')) {
      sessionStorage.setItem('lazord_visit_recorded', '1');
      storeRepository.recordVisit().catch(() => {
        try {
          sessionStorage.removeItem('lazord_visit_recorded');
        } catch {
          // ignore storage errors
        }
      });
    }
  }, [loadStorefront]);

  // Listen to hash/path changes for secret #admin or /admin entry
  useEffect(() => {
    const syncRoute = () => {
      const nextIsAdmin = isAdminLocation();
      setAdminMode(nextIsAdmin);
      if (nextIsAdmin) {
        setCheckingSession(true);
        storeRepository
          .getOwnerSession()
          .then((res) => {
            setOwnerAuthenticated(Boolean(res.authenticated));
            setNeedsOwnerSetup(Boolean(res.needsSetup));
          })
          .catch(() => {
            setOwnerAuthenticated(false);
            setNeedsOwnerSetup(false);
          })
          .finally(() => setCheckingSession(false));
      }
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const totalCartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = (product: Product) => {
    if (isProductOutOfStock(product)) {
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setAddedNotice(`تمت إضافة "${product.nameAr}" إلى سلة التسوق`);
    setTimeout(() => setAddedNotice(null), 2600);
  };

  const handleUpdateQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
      return;
    }
    setCartItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity: qty } : i))
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCartItems((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleSecretAdminTrigger = () => {
    window.location.hash = '#admin';
    setAdminMode(true);
    setCheckingSession(true);
    storeRepository
      .getOwnerSession()
      .then((res) => {
        setOwnerAuthenticated(Boolean(res.authenticated));
        setNeedsOwnerSetup(Boolean(res.needsSetup));
      })
      .catch(() => {
        setOwnerAuthenticated(false);
        setNeedsOwnerSetup(false);
      })
      .finally(() => setCheckingSession(false));
  };

  const handleExitAdminToStore = () => {
    if (window.location.pathname === '/admin' || window.location.pathname === '/admin/') {
      window.history.pushState({}, '', '/');
    } else {
      window.location.hash = '';
    }
    setAdminMode(false);
  };

  const activeSeasonalTheme = normalizeSeasonalTheme(settings.seasonalTheme);
  const activeSeasonalConfig = normalizeSeasonalConfig(settings.seasonalConfig);

  const effectiveStorefrontTheme = trialSeasonal
    ? normalizeSeasonalTheme(trialSeasonal.theme)
    : activeSeasonalTheme;
  const effectiveStorefrontConfig = trialSeasonal
    ? normalizeSeasonalConfig(trialSeasonal.config)
    : activeSeasonalConfig;
  const effectiveThemeOption = getSeasonalThemeOption(effectiveStorefrontTheme);

  const handleTrySeasonalOnStorefront = (
    themeId: SeasonalThemeId,
    config: SeasonalDecorationConfig
  ) => {
    setTrialSeasonal({ theme: themeId, config });
    handleExitAdminToStore();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReturnFromTrialToAdmin = () => {
    setTrialSeasonal(null);
    handleSecretAdminTrigger();
  };

  const handleCommitTrialTheme = async () => {
    if (!trialSeasonal) return;
    setCommittingTrial(true);
    try {
      const updated = await storeRepository.updateSeasonalTheme(
        trialSeasonal.theme,
        trialSeasonal.config
      );
      setSettings(updated);
      setTrialSeasonal(null);
      setAddedNotice(`تم اعتماد وتفعيل «${getSeasonalThemeOption(updated.seasonalTheme).titleAr}» في المتجر بنجاح.`);
      setTimeout(() => setAddedNotice(null), 3500);
    } catch {
      handleReturnFromTrialToAdmin();
    } finally {
      setCommittingTrial(false);
    }
  };

  // --- Strict Protected Owner Route ---
  if (adminMode) {
    if (checkingSession) {
      return (
        <div className="min-h-screen bg-[#141311] text-[#FAF8F4] flex items-center justify-center">
          <p className="text-sm text-[#CFC7B8]">جاري التحقق من جلسة صاحب البراند...</p>
        </div>
      );
    }

    if (!ownerAuthenticated) {
      return (
        <OwnerLoginView
          initialNeedsSetup={needsOwnerSetup}
          seasonalTheme={activeSeasonalTheme}
          seasonalConfig={activeSeasonalConfig}
          onLoginSuccess={() => {
            setNeedsOwnerSetup(false);
            setOwnerAuthenticated(true);
          }}
          onBackToStore={handleExitAdminToStore}
        />
      );
    }

    return (
      <AdminDashboard
        seasonalTheme={activeSeasonalTheme}
        seasonalConfig={activeSeasonalConfig}
        onLogout={() => setOwnerAuthenticated(false)}
        onUnauthorized={() => setOwnerAuthenticated(false)}
        onExitToStore={handleExitAdminToStore}
        onTrySeasonalTheme={handleTrySeasonalOnStorefront}
        onStorefrontUpdated={loadStorefront}
      />
    );
  }

  // --- Public Customer Storefront ---
  return (
    <div
      data-seasonal-theme={effectiveStorefrontTheme}
      className={`min-h-screen flex flex-col ${effectiveThemeOption.pageTintClass} text-[#181715] overflow-x-clip transition-colors duration-500`}
    >
      <SeasonalGreetingBanner theme={effectiveStorefrontTheme} config={effectiveStorefrontConfig} />
      <SeasonalPageCanvas
        theme={effectiveStorefrontTheme}
        config={effectiveStorefrontConfig}
        variant="storefront"
      />
      <StoreHeader
        cartCount={totalCartCount}
        onOpenCart={() => {
          setAddedNotice(null);
          setCartOpen(true);
        }}
        onOpenTrackOrder={() => {
          setTrackInitialNumber('');
          setTrackModalOpen(true);
        }}
        onFilterCategory={(cat) => setCatalogFilter(cat)}
      />

      <main className="flex-1">
        <StoreHero
          brandBio={settings.brandBio}
          seasonalTheme={effectiveStorefrontTheme}
          seasonalConfig={effectiveStorefrontConfig}
          onExploreCatalog={() => {
            document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        <SeasonalSectionDivider
          theme={effectiveStorefrontTheme}
          config={effectiveStorefrontConfig}
        />

        {loadingStore ? (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 rounded-xl bg-white border border-[#E7E0D2] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <ProductCatalog
            products={products}
            activeFilter={catalogFilter}
            seasonalTheme={effectiveStorefrontTheme}
            seasonalConfig={effectiveStorefrontConfig}
            onFilterChange={setCatalogFilter}
            onAddToCart={handleAddToCart}
          />
        )}
      </main>

      <StoreFooter
        settings={settings}
        seasonalTheme={effectiveStorefrontTheme}
        seasonalConfig={effectiveStorefrontConfig}
        onSecretAdminTrigger={handleSecretAdminTrigger}
      />

      {/* Owner Live Storefront Trial Floating Control Bar */}
      {trialSeasonal && (
        <div
          role="region"
          aria-label="شريط تجربة الزينة المباشرة"
          data-testid="live-trial-control-bar"
          className="fixed bottom-4 inset-x-3 sm:inset-x-auto sm:end-5 z-50 px-4 py-3 rounded-xl bg-[#141311]/95 backdrop-blur-xs text-[#FAF8F4] border border-[#B59449] shadow-2xl flex flex-wrap items-center justify-between gap-3"
        >
          <div className="text-xs sm:text-sm">
            <span className="text-[#D4B774] font-semibold">تجربة مباشرة على المتجر: </span>
            <span className="font-bold">{effectiveThemeOption.titleAr}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={committingTrial}
              onClick={() => void handleCommitTrialTheme()}
              data-testid="commit-trial-theme-btn"
              className="px-3.5 py-2 min-h-[38px] rounded-lg bg-[#B59449] hover:bg-[#C6A558] text-[#141311] text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              {committingTrial ? 'جاري التفعيل...' : 'اعتماد وتفعيل الآن'}
            </button>
            <button
              type="button"
              onClick={handleReturnFromTrialToAdmin}
              data-testid="return-from-trial-btn"
              className="px-3.5 py-2 min-h-[38px] rounded-lg border border-[#3A342B] text-[#FAF8F4] hover:bg-white/10 text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              العودة للوحة التحكم
            </button>
          </div>
        </div>
      )}

      {/* Quick Add-to-Cart Toast Feedback */}
      {addedNotice && (
        <div
          role="status"
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:start-5 sm:max-w-md z-40 px-4 py-3 rounded-xl bg-[#141311] text-[#FAF8F4] border border-[#B59449] shadow-lg flex items-center justify-between gap-3 text-xs sm:text-sm"
        >
          <span className="leading-snug">{addedNotice}</span>
          <button
            type="button"
            onClick={() => {
              setAddedNotice(null);
              setCartOpen(true);
            }}
            className="text-xs font-semibold text-[#D4B774] hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            عرض السلة
          </button>
        </div>
      )}

      <CartCheckoutDrawer
        isOpen={cartOpen}
        items={cartItems}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onTrackNewOrder={(trk) => {
          setTrackInitialNumber(trk);
          setTrackModalOpen(true);
        }}
      />

      <TrackOrderModal
        isOpen={trackModalOpen}
        initialTrackingNumber={trackInitialNumber}
        onClose={() => setTrackModalOpen(false)}
      />
    </div>
  );
}
