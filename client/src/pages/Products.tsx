import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Filter } from "lucide-react";

export default function Products() {
  const [selectedCategory, setSelectedCategory] = useState<number | undefined>();
  const [sortBy, setSortBy] = useState<"newest" | "price-low" | "price-high">("newest");
  const [, setLocation] = useState();

  const products = trpc.products.list.useQuery({ categoryId: selectedCategory });
  const categories = trpc.categories.list.useQuery();

  const sortedProducts = useMemo(() => {
    if (!products.data) return [];

    const sorted = [...products.data];
    switch (sortBy) {
      case "price-low":
        return sorted.sort((a, b) => a.price - b.price);
      case "price-high":
        return sorted.sort((a, b) => b.price - a.price);
      case "newest":
      default:
        return sorted.sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  }, [products.data, sortBy]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Produk Kami</h1>
          <p className="text-gray-600">
            Temukan koleksi lengkap merchandise FEB dengan kualitas terbaik
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar - Filters */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-card sticky top-20">
              <div className="flex items-center gap-2 mb-6">
                <Filter className="w-5 h-5" />
                <h2 className="font-bold text-lg">Filter</h2>
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3 text-gray-900">Kategori</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory(undefined)}
                    className={`block w-full text-left px-3 py-2 rounded transition ${
                      selectedCategory === undefined
                        ? "bg-blue-600 text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                    type="button"
                  >
                    Semua Produk
                  </button>
                  {categories.data?.map((category) => (
                    <button
                      key={category.id}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`block w-full text-left px-3 py-2 rounded transition ${
                        selectedCategory === category.id
                          ? "bg-blue-600 text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sort Filter */}
              <div>
                <h3 className="font-semibold mb-3 text-gray-900">Urutkan</h3>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                >
                  <option value="newest">Terbaru</option>
                  <option value="price-low">Harga: Terendah</option>
                  <option value="price-high">Harga: Tertinggi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Products Grid */}
          <div className="lg:col-span-3">
            {products.isLoading ? (
              <div className="text-center py-12">
                <p className="text-gray-600">Memuat produk...</p>
              </div>
            ) : sortedProducts.length > 0 ? (
              <>
                <div className="mb-4 text-sm text-gray-600">
                  Menampilkan {sortedProducts.length} produk
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {sortedProducts.map((product: any) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              </>
            ) : (
              <div className="bg-white rounded-lg p-12 text-center">
                <p className="text-gray-600 mb-4">Tidak ada produk yang ditemukan</p>
                <Button
                  onClick={() => setSelectedCategory(undefined)}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                >
                  Lihat Semua Produk
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
