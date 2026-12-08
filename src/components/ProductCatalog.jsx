import React, { useState } from 'react';
import { useDebounce, useProducts } from '../hooks';

export default function ProductCatalog({
  onSelectProduct,
  favoriteIds = [],
  isFavorite = () => false,
  onToggleFavorite,
}) {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState('default');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 220);

  const { data, isLoading, isFetching, error, refetch } = useProducts({
    category: activeCategory,
    search: debouncedSearch,
    sort: sortOrder,
  });

  const serverItems = data?.items || [];
  const filtered = onlyFavorites
    ? serverItems.filter(item => favoriteIds.includes(item.id))
    : serverItems;

  return (
    <section id="catalog" className="py-24 bg-[#f9f8f5]">
      <div className="max-w-[1240px] mx-auto px-6">
        <div className="text-center mb-12">
          <span className="text-[#c99b63] text-xs font-bold uppercase tracking-[2px] block mb-3">
            Наша продукція
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[38px] font-extrabold text-[#1e3322] leading-tight mb-4">
            Популярні проекти та вироби
          </h2>
          <p className="text-[#5e6c62] text-sm sm:text-base max-w-[650px] mx-auto leading-relaxed">
            Оберіть готову модель або замовте індивідуальне проектування за вашими розмірами та
            побажаннями.
          </p>

          {/* Filter pills, Sorting, Favorites & Search */}
          <div className="flex flex-col items-center justify-center gap-3 mt-8">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {[
                { id: 'all', title: 'Всі вироби' },
                { id: 'gazebo', title: 'Альтанки & Бесідки' },
                { id: 'house', title: 'Будинки & Бані' },
                { id: 'swing', title: 'Гойдалки & Меблі' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                    activeCategory === tab.id
                      ? 'bg-[#1e3322] text-white shadow-md'
                      : 'bg-white text-[#5e6c62] border border-[#1e3322]/10 hover:border-[#c99b63] hover:text-[#c99b63]'
                  }`}
                >
                  {tab.title}
                </button>
              ))}

              <button
                onClick={() => setOnlyFavorites(prev => !prev)}
                className={`px-4 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center gap-1.5 ${
                  onlyFavorites
                    ? 'bg-[#c99b63] text-white shadow-md'
                    : 'bg-white text-[#5e6c62] border border-[#1e3322]/10 hover:border-[#c99b63] hover:text-[#c99b63]'
                }`}
              >
                <span>♥</span>
                <span>Обрані ({favoriteIds.length})</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-xl">
              <div className="w-full sm:flex-1 relative">
                <input
                  type="text"
                  placeholder="🔍 Пошук за назвою, матеріалом або кодом (EZ-G01)..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white border border-[#1e3322]/15 rounded-full px-4 py-2.5 text-xs text-[#1e3322] placeholder-gray-400 focus:outline-none focus:border-[#c99b63]"
                />
                {isFetching && !isLoading && (
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-[#c99b63]">
                    Оновлення...
                  </span>
                )}
              </div>

              <select
                value={sortOrder}
                onChange={e => setSortOrder(e.target.value)}
                aria-label="Сортування каталогу"
                className="w-full sm:w-52 bg-white border border-[#1e3322]/15 rounded-full px-4 py-2.5 text-xs font-semibold text-[#1e3322] focus:outline-none focus:border-[#c99b63]"
              >
                <option value="default">Сортування: за популярністю</option>
                <option value="price-asc">Ціна: спочатку дешевші</option>
                <option value="price-desc">Ціна: спочатку дорожчі</option>
              </select>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="max-w-lg mx-auto mb-8 p-5 rounded-2xl bg-red-50 border border-red-200 text-center space-y-3">
            <p className="text-sm font-semibold text-red-800">
              ⚠️ Не вдалося завантажити каталог: {error.message}
            </p>
            <button
              onClick={() => refetch()}
              className="px-5 py-2 rounded-full bg-[#1e3322] text-white text-xs font-bold hover:bg-[#c99b63] transition-all"
            >
              Спробувати ще раз
            </button>
          </div>
        )}

        {/* Loading Skeleton Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl overflow-hidden border border-[#1e3322]/5 animate-pulse"
              >
                <div className="h-64 bg-[#eae7e2]" />
                <div className="p-7 space-y-3">
                  <div className="h-5 bg-[#eae7e2] rounded w-3/4" />
                  <div className="h-4 bg-[#f0ede8] rounded w-full" />
                  <div className="h-4 bg-[#f0ede8] rounded w-2/3" />
                  <div className="h-10 bg-[#eae7e2] rounded-lg mt-4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map(item => {
              const fav = isFavorite(item.id);
              return (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-[#1e3322]/5 transition-all duration-300 flex flex-col group hover:-translate-y-2"
                >
                  <div className="h-64 overflow-hidden relative bg-[#eae7e2]">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500"
                    />
                    <span className="absolute top-5 left-5 bg-[#1e3322] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                      {item.badge}
                    </span>
                    <div className="absolute top-5 right-5 flex items-center gap-2">
                      <span className="bg-black/60 backdrop-blur-sm text-[#f5ebd9] text-[10px] font-semibold px-2.5 py-1 rounded-md">
                        {item.id}
                      </span>
                      {onToggleFavorite && (
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onToggleFavorite(item.id);
                          }}
                          aria-label={fav ? 'Видалити з обраного' : 'Додати в обране'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all shadow-md ${
                            fav
                              ? 'bg-[#c99b63] text-white scale-105'
                              : 'bg-white/90 text-[#1e3322] hover:bg-[#c99b63] hover:text-white'
                          }`}
                        >
                          {fav ? '♥' : '♡'}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-[#1e3322] text-[20px] group-hover:text-[#c99b63] transition-colors mb-2.5">
                        {item.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#5e6c62] line-clamp-2 leading-relaxed mb-5">
                        {item.desc}
                      </p>

                      {/* Specs Table */}
                      <div className="space-y-2 text-xs mb-6">
                        <div className="flex justify-between py-1.5 border-b border-dashed border-[#1e3322]/10">
                          <span className="text-[#5e6c62]">Матеріал:</span>
                          <span className="font-bold text-[#1e3322]">{item.material}</span>
                        </div>
                        <div className="flex justify-between py-1.5 border-b border-dashed border-[#1e3322]/10">
                          <span className="text-[#5e6c62]">Базовий розмір:</span>
                          <span className="font-bold text-[#1e3322]">{item.size}</span>
                        </div>
                        <div className="flex justify-between py-1.5">
                          <span className="text-[#5e6c62]">Термін виготовлення:</span>
                          <span className="font-bold text-[#2ecc71]">
                            {item.buildDays
                              ? `${item.buildDays} днів + монтаж`
                              : '1–2 дні під ключ'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-5 border-t border-[#1e3322]/10 mt-auto">
                      <div>
                        <span className="block text-[10px] text-[#5e6c62] uppercase font-bold tracking-wider">
                          орієнтовна ціна
                        </span>
                        <span className="text-lg font-black text-[#1e3322]">{item.price}</span>
                      </div>
                      <button
                        onClick={() => onSelectProduct(item)}
                        className="bg-[#1e3322] hover:bg-[#c99b63] text-white px-5 py-2.5 rounded-lg text-xs font-bold transition-all shadow-md hover:shadow-lg"
                      >
                        Детальніше
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12 text-[#5e6c62] space-y-3">
            <p>
              За вашим запитом нічого не знайдено. Спробуйте змінити категорію або очистити фільтри.
            </p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                setSortOrder('default');
                setOnlyFavorites(false);
              }}
              className="px-5 py-2 rounded-full bg-[#1e3322] text-white text-xs font-bold hover:bg-[#c99b63] transition-all"
            >
              Скинути фільтри
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
