import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Trash2, ShoppingCart, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const cartItems = trpc.cart.list.useQuery(undefined, { enabled: isAuthenticated });
  const removeFromCart = trpc.cart.remove.useMutation();
  const updateCartItem = trpc.cart.update.useMutation();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Masuk untuk Melanjutkan</h1>
          <p className="text-gray-600 mb-6">
            Silakan masuk ke akun Anda untuk melihat keranjang belanja
          </p>
          <Button
            onClick={() => {
              const loginUrl = getLoginUrl();
              if (loginUrl) window.location.href = loginUrl;
            }}
            className="w-full bg-blue-600 text-white hover:bg-blue-700"
          >
            Masuk
          </Button>
        </div>
      </div>
    );
  }

  const handleRemove = async (cartItemId: number) => {
    try {
      await removeFromCart.mutateAsync({ cartItemId });
      await cartItems.refetch();
      toast.success("Produk dihapus dari keranjang");
    } catch (error) {
      toast.error("Gagal menghapus produk");
    }
  };

  const handleUpdateQuantity = async (cartItemId: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    try {
      await updateCartItem.mutateAsync({ cartItemId, quantity: newQuantity });
      await cartItems.refetch();
    } catch (error) {
      toast.error("Gagal memperbarui jumlah");
    }
  };

  const total = cartItems.data?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(total);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Keranjang Belanja</h1>
          <p className="text-gray-600">
            {cartItems.data?.length || 0} produk dalam keranjang
          </p>
        </div>

        {cartItems.isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Memuat keranjang...</p>
          </div>
        ) : cartItems.data && cartItems.data.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.data.map((item) => {
                const itemTotal = (item.product?.price || 0) * item.quantity;
                const formattedPrice = new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  minimumFractionDigits: 0,
                }).format(item.product?.price || 0);
                const formattedItemTotal = new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  minimumFractionDigits: 0,
                }).format(itemTotal);

                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-lg p-6 shadow-card flex gap-4"
                  >
                    {/* Product Image */}
                    <div className="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center">
                      {item.product?.image ? (
                        <img
                          src={item.product.image}
                          alt={item.product.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-2xl">📦</span>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-2">
                        {item.product?.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {formattedPrice} per item
                      </p>

                      {/* Quantity Control */}
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity - 1)
                          }
                          className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 transition"
                          type="button"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity + 1)
                          }
                          className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-100 transition"
                          type="button"
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Price & Delete */}
                    <div className="flex flex-col items-end justify-between">
                      <p className="font-bold text-lg text-blue-600">
                        {formattedItemTotal}
                      </p>
                      <button
                        onClick={() => handleRemove(item.id)}
                        className="text-red-600 hover:text-red-700 transition"
                        type="button"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg p-6 shadow-card sticky top-20">
                <h2 className="text-xl font-bold mb-6">Ringkasan Pesanan</h2>

                <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-semibold">{formattedTotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Pengiriman</span>
                    <span className="font-semibold text-green-600">Gratis</span>
                  </div>
                </div>

                <div className="flex justify-between mb-6 text-lg font-bold">
                  <span>Total</span>
                  <span className="text-blue-600">{formattedTotal}</span>
                </div>

                <Link href="/checkout">
                  <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 py-3">
                    Lanjut ke Checkout
                  </Button>
                </Link>

                <Link href="/products">
                  <button className="w-full mt-3 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition flex items-center justify-center gap-2" type="button">
                    <ArrowLeft className="w-4 h-4" />
                    Lanjut Belanja
                  </button>
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-12 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Keranjang Kosong</h2>
            <p className="text-gray-600 mb-6">
              Belum ada produk dalam keranjang Anda
            </p>
            <Link href="/products">
              <Button className="bg-blue-600 text-white hover:bg-blue-700">
                Mulai Belanja
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
