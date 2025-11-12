import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ArrowRight, Zap, Truck, Shield } from "lucide-react";
import ProductCard from "@/components/ProductCard";

export default function Home() {
  const featuredProducts = trpc.products.featured.useQuery({ limit: 6 });
  const categories = trpc.categories.list.useQuery();

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="gradient-blue-dark text-white py-16 md:py-24">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <div className="animate-slide-in-down">
              <h1 className="text-4xl md:text-5xl font-bold mb-4" style={{fontFamily: 'Poppins'}}>
                Selamat Datang di FEB MERCH
              </h1>
              <p className="text-lg text-blue-100 mb-8">
                Koleksi merchandise eksklusif FEB dengan kualitas terbaik. Fashion, ATK, dan merchandise pilihan untuk Anda.
              </p>
              <div className="flex gap-4">
                <Link href="/products">
                  <Button className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8">
                    Belanja Sekarang
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
            <div className="hidden md:block animate-slide-in-up">
              <div className="bg-white/10 rounded-lg p-8 backdrop-blur">
                <div className="text-center">
                  <div className="text-6xl font-bold text-blue-200 mb-4">FEB</div>
                  <p className="text-blue-100">Merchandise Berkualitas Tinggi</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-card text-center">
              <Truck className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Pengiriman Cepat</h3>
              <p className="text-gray-600">Pengiriman ke seluruh Indonesia dengan jaminan keamanan</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-card text-center">
              <Shield className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Produk Berkualitas</h3>
              <p className="text-gray-600">Semua produk telah melalui kontrol kualitas ketat</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-card text-center">
              <Zap className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Harga Terbaik</h3>
              <p className="text-gray-600">Dapatkan harga spesial dan penawaran menarik setiap hari</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-16">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            Kategori Produk
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.data?.map((category) => (
              <Link key={category.id} href={`/products?category=${category.slug}`}>
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-8 card-hover cursor-pointer h-full">
                  <h3 className="text-2xl font-bold text-blue-900 mb-2">
                    {category.name}
                  </h3>
                  <p className="text-blue-700 mb-4">{category.description}</p>
                  <span className="text-blue-600 font-semibold inline-flex items-center">
                    Lihat Produk
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-12 md:py-16 bg-gray-50">
        <div className="container">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center">
            Produk Unggulan
          </h2>
          {featuredProducts.isLoading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Memuat produk...</p>
            </div>
          ) : featuredProducts.data && featuredProducts.data.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.data.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600">Belum ada produk unggulan</p>
            </div>
          )}
          <div className="text-center mt-12">
            <Link href="/products">
              <Button className="bg-blue-600 text-white hover:bg-blue-700 px-8">
                Lihat Semua Produk
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="gradient-blue text-white py-12 md:py-16">
        <div className="container text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Jangan Lewatkan Penawaran Spesial
          </h2>
          <p className="text-lg text-blue-100 mb-8 max-w-2xl mx-auto">
            Dapatkan diskon khusus dan penawaran eksklusif untuk pelanggan setia kami
          </p>
          <Link href="/products">
            <Button className="bg-white text-blue-600 hover:bg-gray-100 font-semibold px-8">
              Belanja Sekarang
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
