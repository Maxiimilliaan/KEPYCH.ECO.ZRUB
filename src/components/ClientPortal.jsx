import React, { useState, useEffect } from 'react';
import { useAuth, useCameras, useOrders, useSendForemanMessage } from '../hooks';
import { downloadOrderContract, formatCurrencyUAH } from '../services/pricingEngine';

const WORKFLOW_STAGES = [
  { id: 1, label: '1. 3D-Проєкт' },
  { id: 2, label: '2. Договір' },
  { id: 3, label: '3. Відбір лісу' },
  { id: 4, label: '4. Рубка' },
  { id: 5, label: '5. Доставка' },
  { id: 6, label: '6. Монтаж (1 день)' },
];

export default function ClientPortal({ isOpen, onClose, initialOrderId = null, onLogout }) {
  const { user, isAuthenticated } = useAuth();
  const {
    data: orders = [],
    isLoading: isOrdersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useOrders({ enabled: isOpen && isAuthenticated });
  const { data: cameras = [] } = useCameras({ enabled: isOpen && isAuthenticated });
  const sendMessageMutation = useSendForemanMessage();

  const [selectedOrderId, setSelectedOrderId] = useState(initialOrderId);
  const [activeCam, setActiveCam] = useState('cam2');
  const [currentTime, setCurrentTime] = useState('');
  const [messageText, setMessageText] = useState('');

  useEffect(() => {
    if (initialOrderId) {
      setSelectedOrderId(initialOrderId);
    }
  }, [initialOrderId]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const activeOrder = orders.find(o => o.id === selectedOrderId) || orders[0] || null;
  const currentCamObj = cameras.find(c => c.id === activeCam) ||
    cameras[1] || {
      id: 'cam2',
      name: 'Live Cam #02 (1080p)',
      loc: 'Стапель контрольної збірки №2',
      resolution: '1080p 60fps',
      preview: '/photo/besedka.png',
    };

  const handleSendMessage = async e => {
    e.preventDefault();
    if (!activeOrder || !messageText.trim()) return;
    try {
      await sendMessageMutation.mutateAsync({
        orderId: activeOrder.id,
        text: messageText.trim(),
      });
      setMessageText('');
    } catch {
      // displayed via sendMessageMutation.error
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="bg-[#18281D] border border-[#C99B63] max-w-5xl w-full rounded-3xl p-6 lg:p-8 shadow-2xl my-8 relative">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#273E2E] pb-4 mb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs uppercase font-bold text-[#C99B63] tracking-wider mb-1">
              <span>Кабінет замовника & Моніторинг будівництва</span>
              {user && (
                <span className="text-[10px] bg-[#121E15] border border-[#273E2E] text-emerald-400 px-2.5 py-0.5 rounded-full normal-case">
                  ✓ {user.fullName} ({user.authProvider})
                </span>
              )}
            </div>
            <h2 className="text-xl lg:text-2xl font-extrabold text-white">
              {activeOrder
                ? `Замовлення #${activeOrder.id}: ${activeOrder.title}`
                : 'Завантаження замовлень...'}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {onLogout && (
              <button
                onClick={onLogout}
                className="px-3.5 py-2 rounded-full bg-[#121E15] border border-red-500/40 text-red-300 hover:bg-red-950/60 text-xs font-bold transition-all"
              >
                Вийти
              </button>
            )}
            <button
              onClick={onClose}
              className="w-10 h-10 rounded-full bg-[#121E15] border border-[#273E2E] text-gray-400 hover:text-white hover:border-[#C99B63] text-xl font-bold flex items-center justify-center transition-all"
              aria-label="Закрити панель"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Multiple Orders Selector */}
        {orders.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mb-5">
            <span className="text-xs font-bold text-gray-400 mr-1">Ваші замовлення:</span>
            {orders.map(order => (
              <button
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all ${
                  activeOrder?.id === order.id
                    ? 'bg-[#C99B63] text-[#121E15] border-[#C99B63]'
                    : 'bg-[#121E15] text-gray-300 border-[#273E2E] hover:border-[#C99B63]'
                }`}
              >
                #{order.id} • {order.progressPercent}%
              </button>
            ))}
          </div>
        )}

        {/* Loading / Error states */}
        {isOrdersLoading && (
          <div className="py-12 text-center text-gray-300 text-sm">
            Завантаження даних замовлень із сервера (TanStack Query)...
          </div>
        )}

        {ordersError && (
          <div className="p-4 rounded-2xl bg-red-950/50 border border-red-500/40 text-red-200 text-xs flex items-center justify-between mb-5">
            <span>⚠️ {ordersError.message}</span>
            <button
              onClick={() => refetchOrders()}
              className="px-3 py-1.5 rounded-lg bg-red-800 hover:bg-red-700 text-white font-bold"
            >
              Повторити
            </button>
          </div>
        )}

        {!isOrdersLoading && activeOrder && (
          <>
            {/* 6 Step Stepper */}
            <div className="bg-[#121E15] p-5 rounded-2xl border border-[#273E2E] mb-6">
              <div className="flex items-center justify-between text-xs font-bold text-gray-400 mb-3">
                <span>Хід виконання робіт під ключ (оформлено {activeOrder.createdAt}):</span>
                <span className="text-[#C99B63]">Готовність: {activeOrder.progressPercent}%</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 text-center text-xs">
                {WORKFLOW_STAGES.map(stage => {
                  const isDone = stage.id < activeOrder.currentStage;
                  const isCurrent = stage.id === activeOrder.currentStage;
                  return (
                    <div
                      key={stage.id}
                      className={`p-2.5 rounded-xl font-bold border ${
                        isDone
                          ? 'bg-[#2ECC71]/20 border-[#2ECC71] text-[#2ECC71]'
                          : isCurrent
                            ? 'bg-[#C99B63]/20 border-[#C99B63] text-[#C99B63] animate-pulse'
                            : 'bg-[#1A2C1F] border-[#273E2E] text-gray-400 font-normal'
                      }`}
                    >
                      {stage.label} {isDone ? '✓' : isCurrent ? '▶' : ''}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3 Columns */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Tech Passport */}
              <div className="bg-[#121E15] p-5 rounded-2xl border border-[#273E2E] text-xs space-y-3">
                <div className="font-bold text-sm text-[#C99B63] border-b border-[#273E2E] pb-2 flex items-center justify-between">
                  <span>Технічний паспорт</span>
                  <span className="text-[10px] text-gray-400">{activeOrder.passportNumber}</span>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-[#273E2E]/40">
                  <span className="text-gray-400">Габарити:</span>
                  <span className="text-white font-medium text-right">
                    {activeOrder.specs.dimensions}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-[#273E2E]/40">
                  <span className="text-gray-400">Матеріал:</span>
                  <span className="text-white font-medium text-right">
                    {activeOrder.specs.material}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-[#273E2E]/40">
                  <span className="text-gray-400">Тип рубки:</span>
                  <span className="text-white font-medium text-right">
                    {activeOrder.specs.cutType}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-1 border-b border-[#273E2E]/40">
                  <span className="text-gray-400">Покриття:</span>
                  <span className="text-white font-medium text-right">
                    {activeOrder.specs.coating}
                  </span>
                </div>
                <div className="flex justify-between gap-2 py-1">
                  <span className="text-gray-400">Відповідальний майстер:</span>
                  <span className="text-[#C99B63] font-medium text-right">
                    {activeOrder.specs.foreman}
                  </span>
                </div>
              </div>

              {/* Live Cam */}
              <div className="bg-[#121E15] p-5 rounded-2xl border border-[#273E2E] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-[#C99B63]">{currentCamObj.name}</span>
                    <span className="bg-red-600 text-white text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                      <span>●</span> LIVE REC
                    </span>
                  </div>
                  <div className="h-36 bg-black rounded-xl overflow-hidden relative mb-3 border border-[#273E2E]">
                    <img
                      src={currentCamObj.preview || '/photo/besedka.png'}
                      alt="Live stream camera"
                      className="w-full h-full object-cover opacity-85"
                    />
                    <div className="absolute top-2 left-2 text-[9px] font-mono text-emerald-400 bg-black/60 px-2 py-0.5 rounded">
                      {currentTime} | {currentCamObj.resolution || '1080p 60fps'}
                    </div>
                    <div className="absolute bottom-1.5 left-2 text-[9px] font-mono text-white/80 bg-black/60 px-2 py-0.5 rounded">
                      ● {currentCamObj.loc}
                    </div>
                  </div>
                </div>

                {/* Camera Switcher Buttons */}
                <div className="grid grid-cols-3 gap-1.5 text-[10px]">
                  {cameras.map(cam => (
                    <button
                      key={cam.id}
                      onClick={() => setActiveCam(cam.id)}
                      className={`py-1 rounded font-semibold transition-all ${
                        activeCam === cam.id
                          ? 'bg-[#C99B63] text-[#121E15]'
                          : 'bg-[#1A2C1F] text-gray-300 hover:text-white'
                      }`}
                    >
                      Камера {cam.id.slice(-1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Financials & Docs */}
              <div className="bg-[#121E15] p-5 rounded-2xl border border-[#273E2E] text-xs space-y-3 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-sm text-[#C99B63] border-b border-[#273E2E] pb-2">
                    Кошторис та договір
                  </div>
                  <div className="space-y-2 mt-3">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Загальна сума:</span>
                      <span className="font-bold text-[#C99B63] text-sm">
                        {formatCurrencyUAH(activeOrder.financials.total)}
                      </span>
                    </div>
                    <div
                      className={`flex justify-between ${
                        activeOrder.financials.advancePaid ? 'text-[#2ECC71]' : 'text-amber-300'
                      }`}
                    >
                      <span>Аванс (50%):</span>
                      <span className="font-bold">
                        {formatCurrencyUAH(activeOrder.financials.advance)} (
                        {activeOrder.financials.advancePaid ? 'Оплачено' : 'Очікує'})
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Залишок після монтажу:</span>
                      <span className="font-bold text-white">
                        {formatCurrencyUAH(activeOrder.financials.remaining)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <button
                    onClick={() => downloadOrderContract(activeOrder, user)}
                    className="w-full bg-[#1A2C1F] border border-[#273E2E] hover:border-[#C99B63] text-white py-2.5 rounded-xl font-bold transition-all text-xs flex items-center justify-center gap-1.5"
                  >
                    <span>📄</span> Завантажити Договір та Кошторис
                  </button>
                  <a
                    href="https://t.me/max1imilian"
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center w-full bg-[#C99B63] text-[#121E15] py-2.5 rounded-xl font-bold hover:bg-[#b0824b] transition-all text-xs"
                  >
                    💬 Написати бригадиру в Telegram
                  </a>
                </div>
              </div>
            </div>

            {/* Direct Foreman Log & POST Message Mutation */}
            <div className="bg-[#121E15] p-5 rounded-2xl border border-[#273E2E] mb-5">
              <div className="text-xs font-bold text-[#C99B63] uppercase tracking-wider mb-3">
                Журнал зв’язку з бригадиром (POST /orders/{activeOrder.id}/messages)
              </div>
              <div className="space-y-2 max-h-32 overflow-y-auto mb-3 pr-1">
                {(activeOrder.messages || []).map(msg => (
                  <div
                    key={msg.id}
                    className={`p-2.5 rounded-xl text-xs border ${
                      msg.role === 'client'
                        ? 'bg-[#C99B63]/10 border-[#C99B63]/30 text-white'
                        : 'bg-[#1A2C1F] border-[#273E2E] text-gray-200'
                    }`}
                  >
                    <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                      <span className="font-bold text-[#C99B63]">{msg.author}</span>
                      <span>{msg.timestamp}</span>
                    </div>
                    <p>{msg.text}</p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSendMessage} className="flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={e => setMessageText(e.target.value)}
                  placeholder="Поставити питання бригадиру щодо етапу рубки або доставки..."
                  className="flex-1 bg-[#1A2C1F] border border-[#273E2E] rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-[#C99B63]"
                />
                <button
                  type="submit"
                  disabled={sendMessageMutation.isPending || !messageText.trim()}
                  className="px-4 py-2 rounded-xl bg-[#C99B63] hover:bg-[#b0824b] disabled:opacity-50 text-[#121E15] text-xs font-extrabold transition-all"
                >
                  {sendMessageMutation.isPending ? 'Надсилаємо...' : 'Надіслати'}
                </button>
              </form>
              {sendMessageMutation.error && (
                <p className="text-[11px] text-red-400 mt-1.5">
                  ⚠️ {sendMessageMutation.error.message}
                </p>
              )}
            </div>
          </>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-[#273E2E]">
          <div className="text-xs text-gray-400">
            Оновлено в реальному часі • JWT-сесія верифікована • TanStack Query Cache
          </div>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-[#273E2E] text-white text-xs font-bold rounded-full hover:bg-gray-700 transition-all"
          >
            Закрити панель
          </button>
        </div>
      </div>
    </div>
  );
}
