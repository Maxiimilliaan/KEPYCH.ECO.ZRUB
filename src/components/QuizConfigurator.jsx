import React, { useReducer, useEffect, useMemo } from 'react';
import {
  EXTRA_OPTIONS,
  ROOF_CONFIG,
  calculateDetailedEstimate,
  formatCurrencyUAH,
} from '../services/pricingEngine';

const initialState = {
  step: 1,
  type: 'gazebo',
  size: 'compact',
  wood: 'spruce',
  roof: 'bitumen',
  extras: [],
};

function quizReducer(state, action) {
  switch (action.type) {
    case 'SET_TYPE':
      return { ...state, type: action.payload };
    case 'SET_SIZE':
      return { ...state, size: action.payload };
    case 'SET_WOOD':
      return { ...state, wood: action.payload };
    case 'SET_ROOF':
      return { ...state, roof: action.payload };
    case 'TOGGLE_EXTRA': {
      const exists = state.extras.includes(action.payload);
      return {
        ...state,
        extras: exists
          ? state.extras.filter(id => id !== action.payload)
          : [...state.extras, action.payload],
      };
    }
    case 'NEXT_STEP':
      return { ...state, step: Math.min(state.step + 1, 3) };
    case 'PREV_STEP':
      return { ...state, step: Math.max(state.step - 1, 1) };
    case 'RESET':
      return initialState;
    case 'RESTORE_STATE':
      return {
        ...initialState,
        ...action.payload,
        extras: Array.isArray(action.payload?.extras) ? action.payload.extras : [],
      };
    default:
      return state;
  }
}

export default function QuizConfigurator({ onCompleteQuiz, isSubmittingOrder = false }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('kepych_quiz_data');
      if (saved) {
        const parsed = JSON.parse(saved);
        dispatch({ type: 'RESTORE_STATE', payload: parsed });
      }
    } catch {
      // LocalStorage access may be restricted
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('kepych_quiz_data', JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const estimate = useMemo(
    () =>
      calculateDetailedEstimate({
        type: state.type,
        size: state.size,
        wood: state.wood,
        roof: state.roof,
        extras: state.extras,
        applyQuizDiscount: true,
      }),
    [state.type, state.size, state.wood, state.roof, state.extras]
  );

  const handleFinish = () => {
    if (onCompleteQuiz) {
      onCompleteQuiz({
        title: `${estimate.structureLabel} (${estimate.sizeLabel})`,
        dimensions: estimate.sizeLabel,
        material: estimate.woodLabel,
        roof: estimate.roofLabel,
        coating: estimate.coating,
        totalPrice: estimate.totalPrice,
      });
    }
  };

  return (
    <section
      id="quiz"
      className="py-20 px-4 bg-[#121E15] relative overflow-hidden text-white border-y border-[#273E2E]/40"
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-block bg-[#1A2C1F] border border-[#C99B63]/40 text-[#C99B63] text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider mb-3">
            Онлайн-конфігуратор • Dynamic Pricing Engine
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">
            Швидкий розрахунок вартості зрубу
          </h2>
          <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto leading-relaxed">
            Дайте відповіді на 3 прості питання — система автоматично розрахує об’єм деревини,
            кошторис зі знижкою -5% та створить замовлення у вашому кабінеті
          </p>
        </div>

        <div className="bg-[#1A2C1F] border border-[#273E2E] rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          {/* Progress bar */}
          <div className="w-full bg-[#121E15] h-2.5 rounded-full mb-8 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#C99B63] to-[#E5C189] h-full transition-all duration-300"
              style={{ width: `${(state.step / 3) * 100}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="text-xs uppercase font-bold tracking-wider text-[#C99B63]">
              Крок {state.step} з 3
            </div>
            <div className="flex items-center gap-2">
              <div className="text-xs font-bold text-gray-300 bg-[#121E15] px-3 py-1 rounded-full border border-[#273E2E]">
                Об’єм лісу: <span className="text-emerald-400">{estimate.timberVolume} м³</span>
              </div>
              <div className="text-xs font-bold text-gray-300 bg-[#121E15] px-3 py-1 rounded-full border border-[#273E2E]">
                Разом (-5%):{' '}
                <span className="text-[#C99B63]">{formatCurrencyUAH(estimate.totalPrice)}</span>
              </div>
            </div>
          </div>

          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">
            {state.step === 1 && 'Що саме ви плануєте побудувати?'}
            {state.step === 2 && 'Оберіть бажані габаритні розміри:'}
            {state.step === 3 && 'Оберіть породу дерева, покрівлю та комплектацію:'}
          </h3>

          {/* Step 1 Options */}
          {state.step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
              {[
                {
                  id: 'gazebo',
                  title: 'Альтанку / Бесідку',
                  desc: 'Зруб або брус для відпочинку на дачі',
                  icon: '🏡',
                  priceNote: 'від 45 000 грн',
                },
                {
                  id: 'house',
                  title: 'Будинок / Лазню зі зрубу',
                  desc: 'Житловий котедж, сауна чи баня',
                  icon: '🌲',
                  priceNote: 'від 145 000 грн',
                },
                {
                  id: 'swing',
                  title: 'Садову гойдалку',
                  desc: 'Якісну гойдалку з масиву дуба чи смереки',
                  icon: '🪵',
                  priceNote: 'від 18 000 грн',
                },
                {
                  id: 'custom',
                  title: 'Індивідуальний виріб',
                  desc: 'За вашими ескізами, кресленнями чи фото',
                  icon: '📐',
                  priceNote: 'від 55 000 грн',
                },
              ].map(opt => (
                <button
                  key={opt.id}
                  onClick={() => dispatch({ type: 'SET_TYPE', payload: opt.id })}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    state.type === opt.id
                      ? 'border-[#C99B63] bg-[#C99B63]/10 ring-1 ring-[#C99B63] shadow-lg shadow-[#C99B63]/10'
                      : 'border-[#273E2E] bg-[#121E15]/60 hover:border-gray-500'
                  }`}
                >
                  <span className="text-3xl p-2 rounded-xl bg-[#121E15] border border-[#273E2E]">
                    {opt.icon}
                  </span>
                  <div className="flex-1">
                    <div className="font-bold text-white text-base">{opt.title}</div>
                    <div className="text-xs text-gray-400 mt-1">{opt.desc}</div>
                    <div className="text-xs font-semibold text-[#C99B63] mt-2">{opt.priceNote}</div>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Step 2 Options */}
          {state.step === 2 && (
            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    id: 'compact',
                    title: 'Компактний варіант',
                    size: '3.0 × 3.0 м (9 м²)',
                    desc: 'Ідеально для затишного подвір’я до 6 осіб',
                  },
                  {
                    id: 'medium',
                    title: 'Оптимальний розмір',
                    size: '4.0 × 4.0 м (16 м²)',
                    desc: 'Найпопулярніший формат для сімейного відпочинку до 10 осіб',
                  },
                  {
                    id: 'large',
                    title: 'Просторий комплекс',
                    size: '4.0 × 6.0 м (24 м²)',
                    desc: 'Для великої компанії, з місцем під BBQ/мангал',
                  },
                  {
                    id: 'custom',
                    title: 'Індивідуальні габарити',
                    size: 'Понад 25 м²',
                    desc: 'За індивідуальним архітектурним проектом',
                  },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => dispatch({ type: 'SET_SIZE', payload: opt.id })}
                    className={`p-5 rounded-2xl border text-left transition-all ${
                      state.size === opt.id
                        ? 'border-[#C99B63] bg-[#C99B63]/10 ring-1 ring-[#C99B63] shadow-lg shadow-[#C99B63]/10'
                        : 'border-[#273E2E] bg-[#121E15]/60 hover:border-gray-500'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-white text-base">{opt.title}</span>
                      <span className="text-xs font-semibold text-[#C99B63] bg-[#121E15] px-2.5 py-1 rounded-md border border-[#273E2E]">
                        {opt.size}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{opt.desc}</p>
                  </button>
                ))}
              </div>

              <div className="p-5 text-center bg-[#121E15] border border-[#273E2E] rounded-2xl">
                <div className="text-[#C99B63] text-sm font-bold mb-1">
                  Орієнтовний термін виготовлення: {estimate.estimatedDays} робочих днів
                </div>
                <div className="text-2xl font-black text-white">
                  {formatCurrencyUAH(estimate.totalPrice)}
                </div>
                <div className="text-xs text-gray-400 mt-1">
                  З урахуванням гарантованої знижки -5% (
                  {formatCurrencyUAH(estimate.discountAmount)}
                  ).
                </div>
              </div>
            </div>
          )}

          {/* Step 3 Options */}
          {state.step === 3 && (
            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    id: 'spruce',
                    title: 'Карпатська смерека',
                    desc: 'Екологічна, легка деревина з приємним хвойним ароматом',
                    badge: 'Базовий вибір',
                  },
                  {
                    id: 'pine',
                    title: 'Високогірна сосна',
                    desc: 'Підвищена смолистість та стійкість до опадів',
                    badge: '+15% довговічність',
                  },
                  {
                    id: 'oak',
                    title: 'Віковий карпатський дуб',
                    desc: 'Максимальна твердість та преміальна благородна текстура',
                    badge: 'Преміум клас',
                  },
                ].map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => dispatch({ type: 'SET_WOOD', payload: opt.id })}
                    className={`p-5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      state.wood === opt.id
                        ? 'border-[#C99B63] bg-[#C99B63]/10 ring-1 ring-[#C99B63] shadow-lg shadow-[#C99B63]/10'
                        : 'border-[#273E2E] bg-[#121E15]/60 hover:border-gray-500'
                    }`}
                  >
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase text-[#C99B63] bg-[#121E15] px-2 py-0.5 rounded border border-[#273E2E] mb-2">
                        {opt.badge}
                      </span>
                      <div className="font-bold text-white text-base mb-1">{opt.title}</div>
                      <div className="text-xs text-gray-400 leading-relaxed">{opt.desc}</div>
                    </div>
                    <div className="mt-4 text-xs font-semibold text-[#2ECC71]">
                      ✓ Антисептик у комплекті
                    </div>
                  </button>
                ))}
              </div>

              {/* Roof & Additional Business Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#121E15] border border-[#273E2E] rounded-2xl p-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#C99B63]">
                    Тип покрівлі:
                  </div>
                  {Object.entries(ROOF_CONFIG).map(([roofKey, roofItem]) => (
                    <button
                      key={roofKey}
                      type="button"
                      onClick={() => dispatch({ type: 'SET_ROOF', payload: roofKey })}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs border transition-all ${
                        state.roof === roofKey
                          ? 'border-[#C99B63] bg-[#C99B63]/15 text-white font-bold'
                          : 'border-[#273E2E] text-gray-300 hover:border-gray-500'
                      }`}
                    >
                      <span>{roofItem.label}</span>
                      <span className="text-[#C99B63]">
                        {roofItem.surcharge === 0
                          ? 'У базі'
                          : `+${formatCurrencyUAH(roofItem.surcharge)}`}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="bg-[#121E15] border border-[#273E2E] rounded-2xl p-4 space-y-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#C99B63]">
                    Додаткові опції під ключ:
                  </div>
                  {EXTRA_OPTIONS.map(extra => {
                    const checked = state.extras.includes(extra.id);
                    return (
                      <label
                        key={extra.id}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs border cursor-pointer transition-all ${
                          checked
                            ? 'border-[#2ECC71] bg-[#2ECC71]/10 text-white font-semibold'
                            : 'border-[#273E2E] text-gray-300 hover:border-gray-500'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => dispatch({ type: 'TOGGLE_EXTRA', payload: extra.id })}
                            className="accent-[#C99B63]"
                          />
                          {extra.label}
                        </span>
                        <span className="text-[#C99B63] shrink-0">
                          +{formatCurrencyUAH(extra.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="p-6 bg-[#121E15] border border-[#C99B63]/40 rounded-2xl space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#273E2E] pb-3">
                  <div>
                    <div className="text-xs uppercase font-bold tracking-wider text-[#C99B63]">
                      Детальний інженерний кошторис
                    </div>
                    <div className="text-sm text-gray-300">
                      {estimate.structureLabel} • {estimate.sizeLabel} • ~{estimate.timberVolume} м³
                      деревини
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-gray-400 line-through">
                      {formatCurrencyUAH(estimate.subtotal)}
                    </div>
                    <div className="text-3xl font-extrabold text-white">
                      {formatCurrencyUAH(estimate.totalPrice)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div className="bg-[#1A2C1F] p-2.5 rounded-xl border border-[#273E2E]">
                    <span className="text-gray-400 block">Зруб + покрівля:</span>
                    <span className="font-bold text-white">
                      {formatCurrencyUAH(estimate.structurePrice + estimate.roofSurcharge)}
                    </span>
                  </div>
                  <div className="bg-[#1A2C1F] p-2.5 rounded-xl border border-[#273E2E]">
                    <span className="text-gray-400 block">Додаткові опції:</span>
                    <span className="font-bold text-white">
                      {formatCurrencyUAH(estimate.extrasTotal)}
                    </span>
                  </div>
                  <div className="bg-[#1A2C1F] p-2.5 rounded-xl border border-[#273E2E]">
                    <span className="text-gray-400 block">Знижка квізу (-5%):</span>
                    <span className="font-bold text-[#2ECC71]">
                      -{formatCurrencyUAH(estimate.discountAmount)}
                    </span>
                  </div>
                  <div className="bg-[#1A2C1F] p-2.5 rounded-xl border border-[#273E2E]">
                    <span className="text-gray-400 block">Аванс 50% / Термін:</span>
                    <span className="font-bold text-[#C99B63]">
                      {formatCurrencyUAH(estimate.advanceAmount)} • {estimate.estimatedDays} дн.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-[#273E2E]">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#2ECC71] font-semibold">
              <span className="text-base">🎁</span> За проходження тесту гарантована знижка -5% на
              монтаж!
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {state.step > 1 && (
                <button
                  onClick={() => dispatch({ type: 'PREV_STEP' })}
                  className="flex-1 sm:flex-initial px-6 py-3 rounded-full border border-[#273E2E] text-xs font-bold text-gray-300 hover:text-white hover:border-[#C99B63] transition-all"
                >
                  Назад
                </button>
              )}
              <button
                disabled={isSubmittingOrder}
                onClick={() => {
                  if (state.step === 3) {
                    handleFinish();
                  } else {
                    dispatch({ type: 'NEXT_STEP' });
                  }
                }}
                className="flex-1 sm:flex-initial px-8 py-3 rounded-full bg-[#C99B63] text-[#121E15] text-xs sm:text-sm font-extrabold hover:bg-[#b0824b] disabled:opacity-60 transition-all shadow-lg shadow-[#C99B63]/25"
              >
                {state.step === 3
                  ? isSubmittingOrder
                    ? 'Створюємо замовлення...'
                    : 'Оформити кошторис у кабінеті'
                  : 'Далі'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
