import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks';
import { validateEmailOrPhone } from '../services/pricingEngine';

export default function AuthModal({ isOpen, onClose, onSuccess, hasPendingOrder = false }) {
  const {
    login,
    isLoggingIn,
    loginError,
    resetLoginError,
    loginWithDiia,
    isDiiaLoading,
    diiaError,
    requestOtp,
    isRequestingOtp,
    otpResult,
    otpError,
  } = useAuth();

  const [loginMethod, setLoginMethod] = useState('otp'); // 'otp' | 'pass'
  const [identifier, setIdentifier] = useState('maksym.kepych@student.uzhnu.edu.ua');
  const [secret, setSecret] = useState('884210');
  const [remember, setRemember] = useState(true);
  const [validationError, setValidationError] = useState('');
  const [otpCooldown, setOtpCooldown] = useState(0);

  useEffect(() => {
    if (otpCooldown <= 0) return undefined;
    const timer = setInterval(() => {
      setOtpCooldown(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpCooldown]);

  if (!isOpen) return null;

  const activeError =
    validationError || loginError?.message || diiaError?.message || otpError?.message || '';

  const handleMethodSwitch = method => {
    setLoginMethod(method);
    setSecret(method === 'otp' ? otpResult?.demoCode || '884210' : '12345678');
    setValidationError('');
    resetLoginError();
  };

  const handleRequestOtp = async () => {
    setValidationError('');
    if (!validateEmailOrPhone(identifier)) {
      setValidationError('Введіть коректний email або номер телефону (+380...).');
      return;
    }
    try {
      const result = await requestOtp(identifier);
      if (result?.demoCode) {
        setSecret(result.demoCode);
      }
      setOtpCooldown(30);
    } catch {
      // handled by otpError
    }
  };

  const handleDiiaLogin = async () => {
    setValidationError('');
    try {
      await loginWithDiia();
      onSuccess();
    } catch {
      // handled by diiaError
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setValidationError('');
    resetLoginError();

    if (!validateEmailOrPhone(identifier)) {
      setValidationError('Введіть коректний номер телефону або email.');
      return;
    }
    if (!secret.trim()) {
      setValidationError(
        loginMethod === 'otp' ? 'Введіть 6-значний OTP код.' : 'Введіть пароль доступу.'
      );
      return;
    }

    try {
      await login({
        method: loginMethod,
        identifier: identifier.trim(),
        secret: secret.trim(),
        remember,
      });
      onSuccess();
    } catch {
      // handled by loginError
    }
  };

  const isBusy = isLoggingIn || isDiiaLoading;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="bg-[#152217] border border-[#C99B63] max-w-md w-full rounded-2xl p-7 shadow-2xl relative">
        <button
          onClick={onClose}
          disabled={isBusy}
          className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10"
          aria-label="Закрити вікно авторизації"
        >
          ✕
        </button>

        <div className="text-center mb-5">
          <div className="inline-block bg-[#1A2C1F] border border-[#C99B63]/40 text-[#C99B63] text-[10px] font-bold px-3 py-1 rounded-full uppercase mb-2">
            Кабінет замовника KEPYCH
          </div>
          <h3 className="text-2xl font-extrabold text-white">Авторизація</h3>
          <p className="text-xs text-gray-400 mt-1">
            {hasPendingOrder
              ? 'Увійдіть, щоб зберегти ваш кошторис та отримати договір підряду'
              : 'Доступ до кошторису, статусу виготовлення зрубу та live-камер'}
          </p>
        </div>

        {/* Diia SSO */}
        <button
          type="button"
          onClick={handleDiiaLogin}
          disabled={isBusy}
          className="w-full bg-[#1A2C1F] border border-[#273E2E] hover:border-[#C99B63] disabled:opacity-60 text-white py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 mb-4 transition-all shadow-md"
        >
          <span>🪪</span>
          {isDiiaLoading ? 'Перевірка Дія.Підпис...' : 'Увійти через Дія.Підпис / Google ID'}
        </button>

        <div className="flex items-center my-4">
          <div className="flex-1 border-t border-[#273E2E]"></div>
          <span className="px-3 text-[10px] text-gray-400 uppercase font-bold tracking-wider">
            або за номером телефону / email
          </span>
          <div className="flex-1 border-t border-[#273E2E]"></div>
        </div>

        {/* Method Switcher */}
        <div className="grid grid-cols-2 gap-2 mb-4 bg-[#121E15] p-1 rounded-xl border border-[#273E2E]">
          <button
            type="button"
            onClick={() => handleMethodSwitch('otp')}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
              loginMethod === 'otp'
                ? 'bg-[#C99B63] text-[#121E15]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Одноразовий SMS/Telegram код
          </button>
          <button
            type="button"
            onClick={() => handleMethodSwitch('pass')}
            className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
              loginMethod === 'pass'
                ? 'bg-[#C99B63] text-[#121E15]'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            Пароль клієнта
          </button>
        </div>

        {activeError && (
          <div className="mb-4 p-3 rounded-xl bg-red-950/60 border border-red-500/50 text-red-200 text-xs">
            ⚠️ {activeError}
          </div>
        )}

        {otpResult?.sent && loginMethod === 'otp' && (
          <div className="mb-4 p-3 rounded-xl bg-[#2ECC71]/15 border border-[#2ECC71]/40 text-[#2ECC71] text-xs">
            ✓ Код надіслано через {otpResult.channel}. Демо-код:{' '}
            <strong className="font-mono">{otpResult.demoCode}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-300 mb-1.5">
              Номер телефону або університетський email:
            </label>
            <input
              type="text"
              value={identifier}
              onChange={e => {
                setIdentifier(e.target.value);
                setValidationError('');
              }}
              className="w-full bg-[#121E15] border border-[#273E2E] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C99B63]"
              placeholder="+380... або student@uzhnu.edu.ua"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-medium text-gray-300">
                {loginMethod === 'otp'
                  ? 'Одноразовий 6-значний код підтвердження:'
                  : 'Пароль доступу:'}
              </label>
              {loginMethod === 'otp' && (
                <button
                  type="button"
                  disabled={isRequestingOtp || otpCooldown > 0}
                  onClick={handleRequestOtp}
                  className="text-[11px] font-semibold text-[#C99B63] hover:underline disabled:text-gray-500"
                >
                  {isRequestingOtp
                    ? 'Надсилаємо...'
                    : otpCooldown > 0
                      ? `Повторити (${otpCooldown}с)`
                      : 'Надіслати новий код'}
                </button>
              )}
            </div>
            <input
              type={loginMethod === 'otp' ? 'text' : 'password'}
              value={secret}
              onChange={e => {
                setSecret(e.target.value);
                setValidationError('');
              }}
              className="w-full bg-[#121E15] border border-[#273E2E] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#C99B63]"
              placeholder={loginMethod === 'otp' ? 'Введіть код з повідомлення' : '••••••••'}
            />
          </div>

          <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={e => setRemember(e.target.checked)}
                className="accent-[#C99B63]"
              />
              <span>Запам'ятати сесію</span>
            </label>
            <button
              type="button"
              onClick={() => handleMethodSwitch(loginMethod === 'otp' ? 'pass' : 'otp')}
              className="text-[#C99B63] hover:underline cursor-pointer bg-transparent border-none p-0 text-xs"
            >
              {loginMethod === 'otp' ? 'Вхід за паролем' : 'OTP через Telegram?'}
            </button>
          </div>

          <button
            type="submit"
            disabled={isBusy}
            className="w-full bg-[#C99B63] text-[#121E15] font-extrabold py-3 rounded-xl text-sm hover:bg-[#b0824b] disabled:opacity-60 transition-all mt-2 shadow-lg shadow-[#C99B63]/25"
          >
            {isLoggingIn ? 'Авторизація (JWT)...' : 'Увійти в кабінет замовника'}
          </button>
        </form>

        <div className="text-center text-[10px] text-gray-400 border-t border-[#273E2E] pt-4 mt-6">
          🔒 256-бітне SSL шифрування • Захищений сесійний JWT-токен (Axios Interceptor)
        </div>
      </div>
    </div>
  );
}
