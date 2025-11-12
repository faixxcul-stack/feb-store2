import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ShoppingCart, ArrowRight } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const orders = trpc.orders.list.useQuery(undefined, { enabled: isAuthenticated });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg p-8 text-center max-w-md">
          <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Masuk untuk Melanjutkan</h1>
          <p className="text-gray-600 mb-6">
            Silakan masuk ke akun Anda untuk melihat riwayat pesanan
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Pesanan Saya</h1>
          <p className="text-gray-600">
            Lihat dan kelola semua pesanan Anda di sini
          </p>
        </div>

        {orders.isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Memuat pesanan...</p>
          </div>
        ) : orders.data && orders.data.length > 0 ? (
          <div className="space-y-4">
            {orders.data.map((order) => {
              const formattedDate = new Date(order.createdAt).toLocaleDateString("id-ID", {
                year: "numeric",
                month: "long",
                day: "numeric",
              });

              const formattedTotal = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                minimumFractionDigits: 0,
              }).format(order.totalAmount);

              const statusColors = {
                pending: "bg-yellow-100 text-yellow-800",
                paid: "bg-green-100 text-green-800",
                processing: "bg-blue-100 text-blue-800",
                shipped: "bg-blue-100 text-blue-800",
                delivered: "bg-green-100 text-green-800",
                cancelled: "bg-red-100 text-red-800",
              };

              const statusLabels = {
                pending: "Menunggu Pembayaran",
                paid: "Dibayar",
                processing: "Diproses",
                shipped: "Dikirim",
                delivered: "Terkirim",
                cancelled: "Dibatalkan",
              };

              return (
                <Link key={order.id} href={`/orders/${order.id}`}>
                  <div className="bg-white rounded-lg p-6 shadow-card hover:shadow-lg transition cursor-pointer">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      {/* Order Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-3">
                          <div>
                            <p className="font-mono font-bold text-lg">
                              {order.orderNumber}
                            </p>
                            <p className="text-sm text-gray-600">{formattedDate}</p>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              statusColors[order.status as keyof typeof statusColors]
                            }`}
                          >
                            {statusLabels[order.status as keyof typeof statusLabels]}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Pengiriman ke: {order.shippingAddress.split("\n")[0]}
                        </p>
                      </div>

                      {/* Total & Action */}
                      <div className="flex flex-col items-end gap-3">
                        <div className="text-right">
                          <p className="text-sm text-gray-600">Total</p>
                          <p className="text-2xl font-bold text-blue-600">
                            {formattedTotal}
                          </p>
                        </div>
                        <Button variant="outline" size="sm" className="border-blue-600 text-blue-600 hover:bg-blue-50">
                          Detail
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white rounded-lg p-12 text-center">
            <ShoppingCart className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">Belum Ada Pesanan</h2>
            <p className="text-gray-600 mb-6">
              Anda belum memiliki pesanan. Mulai belanja sekarang!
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
