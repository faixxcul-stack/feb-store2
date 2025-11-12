import { useRoute } from "wouter";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { ShoppingCart, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function ProductDetail() {
  const [, params] = useRoute("/products/:slug");
  const [quantity, setQuantity] = useState(1);
  const { isAuthenticated } = useAuth();

  const slug = params?.slug as string;
  const product = trpc.products.bySlug.useQuery({ slug }, { enabled: !!slug });
  const addToCart = trpc.cart.add.useMutation();

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      const loginUrl = getLoginUrl();
      if (loginUrl) window.location.href = loginUrl;
      return;
    }

    if (!product.data) return;

    try {
      await addToCart.mutateAsync({
        productId: product.data.id,
        quantity,
      });
      toast.success("Produk ditambahkan ke keranjang!");
      setQuantity(1);
    } catch (error) {
      toast.error("Gagal menambahkan ke keranjang");
    }
  };

  if (product.isLoading) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Memuat produk...</p>
      </div>
    );
  }

  if (!product.data) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Produk tidak ditemukan</p>
      </div>
    );
  }

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(product.data.price);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Back Button */}
        <Link href="/products" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Produk
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-white rounded-lg p-8 shadow-card">
          {/* Product Image */}
          <div className="flex items-center justify-center bg-gray-100 rounded-lg min-h-96">
            {product.data.image ? (
              <img
                src={product.data.image}
                alt={product.data.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <div className="text-center text-gray-400">
                <div className="text-6xl mb-4">📦</div>
                <p>Gambar tidak tersedia</p>
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h1 className="text-3xl md:text-4xl font-bold">{product.data.name}</h1>
                {product.data.featured && (
                  <span className="badge badge-primary">Unggulan</span>
                )}
              </div>

              <p className="text-gray-600 mb-6 text-lg">{product.data.description}</p>

              {/* Price */}
              <div className="mb-8">
                <p className="text-4xl font-bold text-blue-600 mb-2">{formattedPrice}</p>
                <div className="flex items-center gap-4">
                  {product.data.stock > 0 ? (
                    <>
                      <span className="badge badge-success">Tersedia</span>
                      <p className="text-sm text-gray-600">Stok: {product.data.stock}</p>
                    </>
                  ) : (
                    <span className="badge badge-danger">Stok Habis</span>
                  )}
                </div>
              </div>

              {/* Quantity Selector */}
              {product.data.stock > 0 && (
                <div className="mb-8">
                  <label className="block text-sm font-semibold mb-3">Jumlah</label>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                      type="button"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      min="1"
                      max={product.data.stock}
                      className="w-16 px-3 py-2 border border-gray-300 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.data!.stock, quantity + 1))}
                      className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition"
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Add to Cart Button */}
            <Button
              onClick={handleAddToCart}
              disabled={product.data.stock === 0 || addToCart.isPending}
              className="w-full bg-blue-600 text-white hover:bg-blue-700 py-3 text-lg disabled:bg-gray-400"
            >
              <ShoppingCart className="w-5 h-5 mr-2" />
              {addToCart.isPending ? "Menambahkan..." : "Tambah ke Keranjang"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
