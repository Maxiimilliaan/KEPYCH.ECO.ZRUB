import React, { useState, useEffect } from 'react';
import { usePortfolio } from '../hooks';

export default function PortfolioSection() {
  const [filter, setFilter] = useState('all');
  const [currentIndex, setCurrentIndex] = useState(null);

  const { data, isLoading, error, refetch } = usePortfolio(filter);
  const filtered = data?.items || [];
  const counts = data?.counts || { all: 30, gazebo: 9, house: 5, swing: 10, custom: 6 };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = e => {
      if (currentIndex === null || filtered.length === 0) return;
      if (e.key === 'Escape') setCurrentIndex(null);
      if (e.key === 'ArrowRight') {
        setCurrentIndex(prev => (prev + 1) % filtered.length);
      }
      if (e.key === 'ArrowLeft') {
        setCurrentIndex(prev => (prev - 1 + filtered.length) % filtered.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, filtered.length]);

  const activeItem = currentIndex !== null ? filtered[currentIndex] : null;

  return (
    <section id="portfolio" className="py-24 bg-[#f9f8f5]">
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-[#c99b63] text-xs font-bold uppercase tracking-[2px] block mb-3">
            Портфоліо
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[38px] font-extrabold text-[#1e3322] leading-tight mb-4">
            Галерея наших об'єктів ({counts.all})
          </h2>
          <p className="text-[#5e6c62] text-sm sm:text-base max-w-[650px] mx-auto leading-relaxed">
            Реальні фотографії побудованих нами альтанок, будинків зі зрубу та гойдалок у різних
            куточках України.
          </p>

          {/* Filter buttons */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            {[
              { id: 'all', title: `Всі роботи (${counts.all})` },
              { id: 'gazebo', title: `Альтанки (${counts.gazebo})` },
              { id: 'house', title: `Будинки та лазні (${counts.house})` },
              { id: 'swing', title: `Садові гойдалки (${counts.swing})` },
              { id: 'custom', title: `Індивідуальні вироби (${counts.custom})` },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setFilter(tab.id);
                  setCurrentIndex(null);
                }}
                className={`px-4 sm:px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  filter === tab.id
                    ? 'bg-[#1e3322] text-white shadow-md'
                    : 'bg-white text-[#5e6c62] border border-[#1e3322]/10 hover:border-[#c99b63] hover:text-[#c99b63]'
                }`}
              >
                {tab.title}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="max-w-lg mx-auto mb-8 p-5 rounded-2xl bg-red-50 border border-red-200 text-center space-y-3">
            <p className="text-sm font-semibold text-red-800">⚠️ {error.message}</p>
            <button
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#1e3322] text-white text-xs font-bold hover:bg-[#c99b63]"
            >
              Повторити запит
            </button>
          </div>
        )}

        {/* Portfolio Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-64 rounded-2xl bg-[#eae7e2] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filtered.map((item, index) => (
              <div
                key={item.id}
                onClick={() => setCurrentIndex(index)}
                className="group relative bg-white rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer h-64 border border-[#1e3322]/5"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#121e15]/90 via-[#121e15]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                  <span className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-xs border border-white/30 text-white">
                    🔍
                  </span>
                  <h4 className="text-sm sm:text-base font-bold text-white mb-1 line-clamp-2">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-[#c99b63] font-medium">{item.location}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lightbox Modal with Next / Prev */}
        {activeItem && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-fade-in"
            onClick={() => setCurrentIndex(null)}
          >
            {/* Prev Button */}
            <button
              onClick={e => {
                e.stopPropagation();
                setCurrentIndex(prev => (prev - 1 + filtered.length) % filtered.length);
              }}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white text-2xl flex items-center justify-center transition-all border border-white/20"
              aria-label="Попереднє фото"
            >
              ‹
            </button>

            {/* Next Button */}
            <button
              onClick={e => {
                e.stopPropagation();
                setCurrentIndex(prev => (prev + 1) % filtered.length);
              }}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full bg-white/10 hover:bg-white/25 text-white text-2xl flex items-center justify-center transition-all border border-white/20"
              aria-label="Наступне фото"
            >
              ›
            </button>

            {/* Close Button */}
            <button
              onClick={() => setCurrentIndex(null)}
              className="absolute top-5 right-5 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-[#c99b63] text-white flex items-center justify-center font-bold text-lg transition-all border border-white/20"
              aria-label="Закрити"
            >
              ✕
            </button>

            {/* Lightbox Box */}
            <div
              className="bg-white rounded-2xl overflow-hidden shadow-2xl max-w-4xl w-full relative"
              onClick={e => e.stopPropagation()}
            >
              <div className="max-h-[65vh] bg-[#0c140e] flex items-center justify-center relative">
                <img
                  src={activeItem.image}
                  alt={activeItem.title}
                  className="w-full max-h-[65vh] object-contain"
                />
                <span className="absolute bottom-3 right-4 text-[11px] text-white/80 bg-black/60 px-3 py-1 rounded-full border border-white/15">
                  {currentIndex + 1} / {filtered.length}
                </span>
              </div>
              <div className="p-6 sm:p-7">
                <div className="text-xs font-bold text-[#c99b63] uppercase tracking-wider mb-1">
                  📍 {activeItem.location}
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#1e3322] mb-2">
                  {activeItem.title}
                </h3>
                <p className="text-sm text-[#5e6c62] leading-relaxed">{activeItem.desc}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
