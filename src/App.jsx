import React, { useState, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import ProductCatalog from './components/ProductCatalog';
import QuizConfigurator from './components/QuizConfigurator';
import AdvantagesSection from './components/AdvantagesSection';
import PortfolioSection from './components/PortfolioSection';
import WorkflowSteps from './components/WorkflowSteps';
import FAQSection from './components/FAQSection';
import ContactSection from './components/ContactSection';
import ProductModal from './components/ProductModal';
import ClientPortal from './components/ClientPortal';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import { useAuth, useCreateOrder, useFavorites } from './hooks';

export default function App() {
  const { isAuthenticated, user, logout } = useAuth();
  const createOrderMutation = useCreateOrder();
  const { favoriteIds, favoritesCount, toggleFavorite, isFavorite } = useFavorites();

  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isPortalOpen, setIsPortalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [pendingOrderDraft, setPendingOrderDraft] = useState(null);
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(prev => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  const submitOrderAndOpenPortal = useCallback(
    async draft => {
      try {
        const createdOrder = await createOrderMutation.mutateAsync(draft);
        setActiveOrderId(createdOrder.id);
        setIsPortalOpen(true);
        showToast(`Замовлення #${createdOrder.id} успішно створено та додано до кабінету!`);
      } catch (err) {
        showToast(err.message || 'Не вдалося оформити замовлення', 'error');
      }
    },
    [createOrderMutation, showToast]
  );

  const handleOpenAuth = () => setIsAuthOpen(true);

  const handleOpenPortal = () => {
    if (isAuthenticated) {
      setIsPortalOpen(true);
    } else {
      setIsAuthOpen(true);
    }
  };

  const handleAuthSuccess = async () => {
    setIsAuthOpen(false);
    if (pendingOrderDraft) {
      const draft = pendingOrderDraft;
      setPendingOrderDraft(null);
      await submitOrderAndOpenPortal(draft);
    } else {
      setIsPortalOpen(true);
      showToast('Авторизацію успішно виконано! Сесія активна.');
    }
  };

  const handleOrderFromQuiz = async orderDraft => {
    if (isAuthenticated) {
      await submitOrderAndOpenPortal(orderDraft);
    } else {
      setPendingOrderDraft(orderDraft);
      setIsAuthOpen(true);
      showToast('Увійдіть у кабінет, щоб закріпити розрахований кошторис за вами.', 'info');
    }
  };

  const handleOrderFromProduct = async product => {
    setSelectedProduct(null);
    const orderDraft = {
      title: `${product.name} (${product.id})`,
      dimensions: product.size,
      material: product.material,
      roof: 'Бітумна черепиця Shinglas',
      coating: 'Масло-віск Tikkurila Valtti',
      totalPrice: product.priceValue || 45000,
    };
    if (isAuthenticated) {
      await submitOrderAndOpenPortal(orderDraft);
    } else {
      setPendingOrderDraft(orderDraft);
      setIsAuthOpen(true);
      showToast('Авторизуйтесь для оформлення замовлення з каталогу.', 'info');
    }
  };

  const handleLogout = async () => {
    await logout();
    setIsPortalOpen(false);
    setActiveOrderId(null);
    showToast('Ви успішно вийшли з кабінету замовника.', 'info');
  };

  return (
    <div className="min-h-screen bg-[#f9f8f5] text-[#1f2721]">
      <Navbar
        onOpenAuth={handleOpenAuth}
        onOpenPortal={handleOpenPortal}
        onLogout={handleLogout}
        user={user}
        isAuthenticated={isAuthenticated}
        favoritesCount={favoritesCount}
      />

      {/* Global Business Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] max-w-sm animate-fade-in">
          <div
            className={`px-5 py-3.5 rounded-2xl shadow-2xl border text-xs sm:text-sm font-semibold flex items-center gap-3 ${
              toast.type === 'error'
                ? 'bg-red-950/95 border-red-500/50 text-red-100'
                : toast.type === 'info'
                  ? 'bg-[#121e15]/95 border-[#c99b63] text-[#f5ebd9]'
                  : 'bg-[#121e15]/95 border-[#2ecc71] text-white'
            }`}
          >
            <span className="text-base">
              {toast.type === 'error' ? '⚠️' : toast.type === 'info' ? 'ℹ️' : '✓'}
            </span>
            <span>{toast.message}</span>
            <button
              onClick={() => setToast(null)}
              className="ml-auto text-white/60 hover:text-white text-xs"
              aria-label="Закрити сповіщення"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      <main>
        <HeroSection
          onOpenQuiz={() => {
            const el = document.getElementById('quiz');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <ProductCatalog
          onSelectProduct={prod => setSelectedProduct(prod)}
          favoriteIds={favoriteIds}
          isFavorite={isFavorite}
          onToggleFavorite={id => {
            const wasFav = isFavorite(id);
            toggleFavorite(id);
            showToast(wasFav ? 'Виріб прибрано з обраного' : 'Виріб збережено в обране', 'info');
          }}
        />
        <QuizConfigurator
          onCompleteQuiz={handleOrderFromQuiz}
          isSubmittingOrder={createOrderMutation.isPending}
        />
        <AdvantagesSection />
        <PortfolioSection />
        <WorkflowSteps />
        <FAQSection />
        <ContactSection />
      </main>

      <Footer />

      <ProductModal
        product={selectedProduct}
        isOpen={Boolean(selectedProduct)}
        onClose={() => setSelectedProduct(null)}
        onOrder={handleOrderFromProduct}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => {
          setIsAuthOpen(false);
          setPendingOrderDraft(null);
        }}
        onSuccess={handleAuthSuccess}
        hasPendingOrder={Boolean(pendingOrderDraft)}
      />

      <ClientPortal
        isOpen={isPortalOpen}
        onClose={() => setIsPortalOpen(false)}
        initialOrderId={activeOrderId}
        onLogout={handleLogout}
      />
    </div>
  );
}
