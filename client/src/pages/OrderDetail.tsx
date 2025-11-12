import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ArrowLeft } from "lucide-react";

export default function OrderDetail() {
  const [, params] = useRoute("/orders/:id");

  const orderId = params?.id ? parseInt(params.id) : undefined;
  const order = trpc.orders.byId.useQuery({ id: orderId! }, { enabled: !!orderId });

  if (order.isLoading) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Memuat detail pesanan...</p>
      </div>
    );
  }

  if (!order.data) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Pesanan tidak ditemukan</p>
      </div>
    );
  }

  const formattedDate = new Date(order.data.createdAt).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(order.data.totalAmount);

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
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Back Button */}
        <Link href="/orders" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Pesanan
        </Link>

        <h1 className="text-4xl font-bold mb-8">Detail Pesanan</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-gray-600">Nomor Pesanan</p>
                  <p className="font-mono font-bold text-2xl">
                    {order.data.orderNumber}
                  </p>
                </div>
                <span
                  className={`px-4 py-2 rounded-full text-sm font-semibold ${
                    statusColors[order.data.status as keyof typeof statusColors]
                  }`}
                >
                  {statusLabels[order.data.status as keyof typeof statusLabels]}
                </span>
              </div>
              <p className="text-gray-600">Tanggal Pesanan: {formattedDate}</p>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <h2 className="text-xl font-bold mb-4">Produk yang Dipesan</h2>
              <div className="space-y-4">
                {order.data.items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between pb-4 border-b border-gray-200 last:border-b-0"
                  >
                    <div className="flex-1">
                      <h3 className="font-bold text-lg mb-1">{item.productName}</h3>
                      <p className="text-sm text-gray-600">
                        Jumlah: {item.quantity} x{" "}
                        {new Intl.NumberFormat("id-ID", {
                          style: "currency",
                          currency: "IDR",
                          minimumFractionDigits: 0,
                        }).format(item.price)}
                      </p>
                    </div>
                    <p className="font-bold text-lg text-blue-600">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Information */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <h2 className="text-xl font-bold mb-4">Informasi Pengiriman</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Nama Penerima</p>
                  <p className="font-semibold">{order.data.customerName}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Alamat Pengiriman</p>
                  <p className="font-semibold whitespace-pre-wrap">
                    {order.data.shippingAddress}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Nomor Telepon</p>
                  <p className="font-semibold">{order.data.customerPhone}</p>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <h2 className="text-xl font-bold mb-4">Informasi Pembayaran</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-600">Metode Pembayaran</p>
                  <p className="font-semibold uppercase">
                    {order.data.paymentMethod}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status Pembayaran</p>
                  <p
                    className={`font-semibold ${
                      order.data.paymentStatus === "completed"
                        ? "text-green-600"
                        : order.data.paymentStatus === "failed"
                          ? "text-red-600"
                          : "text-yellow-600"
                    }`}
                  >
                    {order.data.paymentStatus === "completed"
                      ? "Sudah Dibayar"
                      : order.data.paymentStatus === "failed"
                        ? "Pembayaran Gagal"
                        : "Menunggu Pembayaran"}
                  </p>
                </div>
              </div>
            </div>

            {/* Notes */}
            {order.data.notes && (
              <div className="bg-white rounded-lg p-6 shadow-card">
                <h2 className="text-xl font-bold mb-4">Catatan</h2>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {order.data.notes}
                </p>
              </div>
            )}
          </div>

          {/* Summary Sidebar */}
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

              <div className="flex justify-between text-lg font-bold mb-6">
                <span>Total</span>
                <span className="text-blue-600">{formattedTotal}</span>
              </div>

              {/* Status Timeline */}
              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-900">Status Pesanan</p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                    <span className="text-gray-700">Pesanan Dibuat</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 ${
                      order.data.paymentStatus === "completed"
                        ? "text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full ${
                        order.data.paymentStatus === "completed"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Pembayaran Diterima</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 ${
                      order.data.status === "processing" ||
                      order.data.status === "shipped" ||
                      order.data.status === "delivered"
                        ? "text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full ${
                        order.data.status === "processing" ||
                        order.data.status === "shipped" ||
                        order.data.status === "delivered"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Diproses</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 ${
                      order.data.status === "shipped" ||
                      order.data.status === "delivered"
                        ? "text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full ${
                        order.data.status === "shipped" ||
                        order.data.status === "delivered"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Dikirim</span>
                  </div>
                  <div
                    className={`flex items-center gap-3 ${
                      order.data.status === "delivered"
                        ? "text-gray-900"
                        : "text-gray-400"
                    }`}
                  >
                    <div
                      className={`w-3 h-3 rounded-full ${
                        order.data.status === "delivered"
                          ? "bg-green-600"
                          : "bg-gray-300"
                      }`}
                    ></div>
                    <span>Terkirim</span>
                  </div>
                </div>
              </div>

              <Link href="/products" className="block mt-6">
                <Button className="w-full bg-blue-600 text-white hover:bg-blue-700">
                  Lanjut Belanja
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
