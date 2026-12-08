export const BASE_PRICES = {
  gazebo: 45000,
  house: 145000,
  swing: 18000,
  custom: 55000,
};

export const STRUCTURE_LABELS = {
  gazebo: 'Альтанка з дикого зрубу',
  house: 'Будинок / Лазня зі зрубу',
  swing: 'Садова гойдалка з масиву',
  custom: 'Індивідуальний проєкт зі зрубу',
};

export const SIZE_CONFIG = {
  compact: {
    label: '3.0 × 3.0 м (9 м²)',
    multiplier: 1.0,
    timberVolume: 4.5,
    buildDays: 7,
  },
  medium: {
    label: '4.0 × 4.0 м (16 м²)',
    multiplier: 1.35,
    timberVolume: 7.2,
    buildDays: 10,
  },
  large: {
    label: '4.0 × 6.0 м (24 м²)',
    multiplier: 1.8,
    timberVolume: 11.4,
    buildDays: 14,
  },
  custom: {
    label: 'Понад 25 м² (індивідуально)',
    multiplier: 2.1,
    timberVolume: 15.0,
    buildDays: 21,
  },
};

export const WOOD_CONFIG = {
  spruce: {
    label: 'Карпатська смерека Ø24–28 см',
    multiplier: 1.0,
    coating: 'Масло-віск Tikkurila Valtti',
  },
  pine: {
    label: 'Високогірна сосна Ø26–28 см',
    multiplier: 1.15,
    coating: 'Антисептик Remmers HK-Lasur',
  },
  oak: {
    label: 'Віковий карпатський дуб',
    multiplier: 1.45,
    coating: 'Преміальна лляна олія з воском',
  },
};

export const ROOF_CONFIG = {
  bitumen: {
    label: 'Бітумна черепиця Shinglas',
    surcharge: 0,
  },
  metal: {
    label: 'Металочерепиця Ruukki (Фінляндія)',
    surcharge: 6500,
  },
  reed: {
    label: 'Автентична карпатська дранка',
    surcharge: 14000,
  },
};

export const EXTRA_OPTIONS = [
  {
    id: 'foundation',
    label: 'Стовпчастий фундамент під ключ',
    price: 9500,
  },
  {
    id: 'lighting',
    label: 'Ретро LED-освітлення та розетки',
    price: 4200,
  },
  {
    id: 'bbqZone',
    label: 'Зона BBQ / підготовка під мангал',
    price: 12000,
  },
  {
    id: 'furniture',
    label: 'Масивний стіл + 2 лави зі зрубу',
    price: 15500,
  },
];

export const QUIZ_DISCOUNT_RATE = 0.05;

/**
 * Computes a complete itemized business estimate for a wooden structure configuration.
 */
export function calculateDetailedEstimate({
  type = 'gazebo',
  size = 'compact',
  wood = 'spruce',
  roof = 'bitumen',
  extras = [],
  applyQuizDiscount = true,
}) {
  const base = BASE_PRICES[type] || BASE_PRICES.gazebo;
  const sizeInfo = SIZE_CONFIG[size] || SIZE_CONFIG.compact;
  const woodInfo = WOOD_CONFIG[wood] || WOOD_CONFIG.spruce;
  const roofInfo = ROOF_CONFIG[roof] || ROOF_CONFIG.bitumen;

  const structurePrice = Math.round(base * sizeInfo.multiplier * woodInfo.multiplier);
  const roofSurcharge = roofInfo.surcharge;

  const selectedExtras = EXTRA_OPTIONS.filter(opt => extras.includes(opt.id));
  const extrasTotal = selectedExtras.reduce((sum, opt) => sum + opt.price, 0);

  const subtotal = structurePrice + roofSurcharge + extrasTotal;
  const discountAmount = applyQuizDiscount ? Math.round(subtotal * QUIZ_DISCOUNT_RATE) : 0;
  const totalPrice = subtotal - discountAmount;
  const advanceAmount = Math.round(totalPrice * 0.5);
  const remainingAmount = totalPrice - advanceAmount;

  const structureMultiplier = type === 'house' ? 2.2 : type === 'swing' ? 0.35 : 1.0;
  const timberVolume = Number((sizeInfo.timberVolume * structureMultiplier).toFixed(1));
  const estimatedDays = Math.max(
    3,
    Math.round(sizeInfo.buildDays * (type === 'house' ? 1.8 : type === 'swing' ? 0.5 : 1))
  );

  return {
    structureLabel: STRUCTURE_LABELS[type] || STRUCTURE_LABELS.gazebo,
    sizeLabel: sizeInfo.label,
    woodLabel: woodInfo.label,
    coating: woodInfo.coating,
    roofLabel: roofInfo.label,
    selectedExtras,
    structurePrice,
    roofSurcharge,
    extrasTotal,
    subtotal,
    discountRate: applyQuizDiscount ? QUIZ_DISCOUNT_RATE : 0,
    discountAmount,
    totalPrice,
    advanceAmount,
    remainingAmount,
    timberVolume,
    estimatedDays,
  };
}

export function formatCurrencyUAH(amount) {
  return `${Number(amount || 0).toLocaleString('uk-UA')} грн`;
}

export function validateUkrainianPhone(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 12;
}

export function validateEmailOrPhone(identifier) {
  const trimmed = String(identifier || '').trim();
  if (!trimmed) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(trimmed) || validateUkrainianPhone(trimmed);
}

/**
 * Generates and downloads a real contract / estimate file for a client order.
 */
export function downloadOrderContract(order, user) {
  if (!order) return;

  const lines = [
    '====================================================================',
    '               ДОГОВІР ПІДРЯДУ ТА ТЕХНІЧНИЙ КОШТОРИС',
    '                     ТМ «KEPYCH ECO ZRUB»',
    '====================================================================',
    `Номер замовлення:        #${order.id}`,
    `Номер техпаспорта:       ${order.passportNumber}`,
    `Дата оформлення:         ${order.createdAt}`,
    `Замовник:                ${user?.fullName || 'Клієнт KEPYCH ECO ZRUB'}`,
    `Контакт замовника:       ${user?.email || user?.phone || '—'}`,
    '--------------------------------------------------------------------',
    '1. ПРЕДМЕТ ДОГОВОРУ ТА ТЕХНІЧНІ ХАРАКТЕРИСТИКИ',
    `   Найменування:         ${order.title}`,
    `   Габарити:             ${order.specs.dimensions}`,
    `   Матеріал:             ${order.specs.material}`,
    `   Тип рубки:            ${order.specs.cutType}`,
    `   Покрівля:             ${order.specs.roof || 'Бітумна черепиця Shinglas'}`,
    `   Захисне покриття:     ${order.specs.coating}`,
    `   Відповідальний:       ${order.specs.foreman}`,
    '--------------------------------------------------------------------',
    '2. ФІНАНСОВІ УМОВИ',
    `   Загальна вартість:    ${formatCurrencyUAH(order.financials.total)}`,
    `   Аванс (50%):          ${formatCurrencyUAH(order.financials.advance)} (${
      order.financials.advancePaid ? 'Оплачено' : 'Очікує оплати'
    })`,
    `   Залишок після монтажу:${formatCurrencyUAH(order.financials.remaining)}`,
    '--------------------------------------------------------------------',
    '3. СТАТУС ВИРОБНИЦТВА',
    `   Поточна готовність:   ${order.progressPercent}%`,
    `   Активний етап:        ${order.currentStage}/6`,
    '====================================================================',
    'Виробництво: Україна, Закарпатська обл., м. Ужгород',
    'Тел.: +38 (097) 400-4463 | Email: maksym.kepych@student.uzhnu.edu.ua',
    '====================================================================',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Contract_${order.id}_KEPYCH_ECO_ZRUB.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
