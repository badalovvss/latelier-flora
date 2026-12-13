'use client';

import { useState, useMemo } from 'react';
import { Category, Product } from '@/types/database';
import ProductCard from './ProductCard';
import { Search, SlidersHorizontal, X } from 'lucide-react';

interface CatalogFilterProps {
  products: Product[];
  categories: Category[];
  initialCategory?: string;
}

export default function CatalogFilter({
  products,
  categories,
  initialCategory = 'all',
}: CatalogFilterProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyInStock, setOnlyInStock] = useState<boolean>(false);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        product.categories?.slug === selectedCategory;

      const matchesSearch =
        searchQuery.trim() === '' ||
        product.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.description &&
          product.description.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesStock = !onlyInStock || product.in_stock;

      return matchesCategory && matchesSearch && matchesStock;
    });
  }, [products, selectedCategory, searchQuery, onlyInStock]);

  return (
    <div className="space-y-10">
      {/* Filtr və Axtarış Zolağı */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-border-soft shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Kateqoriya Düymələri */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-forest text-cream shadow-xs'
                  : 'bg-cream hover:bg-cream-dark text-forest'
              }`}
            >
              Hamısı ({products.length})
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-forest text-cream shadow-xs'
                    : 'bg-cream hover:bg-cream-dark text-forest'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Sağ: Axtarış və Stok Keçidi */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buket və ya çiçək axtar..."
                className="w-full pl-10 pr-8 py-2 rounded-full bg-cream border border-border-soft text-sm text-ink placeholder:text-muted focus:outline-none focus:border-forest transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-forest cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <button
              onClick={() => setOnlyInStock(!onlyInStock)}
              className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                onlyInStock
                  ? 'bg-terracotta/10 border-terracotta text-terracotta'
                  : 'bg-cream border-border-soft text-muted hover:text-forest'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Yalnız mövcud olanlar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Məhsul Şəbəkəsi */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-border-soft">
          <p className="font-serif text-2xl text-forest mb-2">
            Uyğun kompozisiya tapılmadı
          </p>
          <p className="text-sm text-muted mb-6">
            Axtarış sözünü dəyişin və ya bütün kateqoriyalara baxın.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setOnlyInStock(false);
            }}
            className="px-6 py-2.5 rounded-full bg-forest text-cream text-sm font-medium hover:bg-forest-light transition-colors cursor-pointer"
          >
            Filtrləri sıfırla
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}