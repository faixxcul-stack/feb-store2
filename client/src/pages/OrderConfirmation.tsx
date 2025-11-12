import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { CheckCircle } from "lucide-react";

export default function OrderConfirmation() {
  const [, params] = useRoute("/order-confirmation/:orderId");

  const orderId = params?.orderId ? parseInt(params.orderId) : undefined;
  const order = trpc.orders.byId.useQuery({ id: orderId! }, { enabled: !!orderId });

  if (order.isLoading) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Memuat...</p>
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

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(order.data.totalAmount);

  const formattedDate = new Date(order.data.createdAt).toLocaleDateString("id-ID", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      <div className="container py-12">
        {/* Success Message */}
        <div className="max-w-2xl mx-auto text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="bg-green-100 rounded-full p-4">
              <CheckCircle className="w-16 h-16 text-green-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4">Pembayaran Berhasil!</h1>
          <p className="text-lg text-gray-600 mb-8">
            Terima kasih telah berbelanja di FEB MERCH. Pesanan Anda telah dikonfirmasi dan akan segera diproses.
          </p>
        </div>

        {/* Order Details */}
        <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-card p-8 mb-8">
          <h2 className="text-2xl font-bold mb-6">Detail Pesanan</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            {/* Order Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informasi Pesanan</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Nomor Pesanan</p>
                  <p className="font-mono font-bold text-lg">{order.data.orderNumber}</p>
                </div>
                <div>
                  <p className="text-gray-600">Tanggal Pesanan</p>
                  <p className="font-semibold">{formattedDate}</p>
                </div>
                <div>
                  <p className="text-gray-600">Status Pesanan</p>
                  <p className="font-semibold text-green-600 capitalize">
                    {order.data.status === "paid" ? "Dibayar" : order.data.status}
                  </p>
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">Informasi Pengiriman</h3>
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Nama</p>
                  <p className="font-semibold">{order.data.customerName}</p>
                </div>
                <div>
                  <p className="text-gray-600">Email</p>
                  <p className="font-semibold">{order.data.customerEmail}</p>
                </div>
                <div>
                  <p className="text-gray-600">Nomor Telepon</p>
                  <p className="font-semibold">{order.data.customerPhone}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-gray-50 rounded-lg p-4 mb-8">
            <h3 className="font-semibold text-gray-900 mb-2">Alamat Pengiriman</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{order.data.shippingAddress}</p>
          </div>

          {/* Order Items */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-4">Produk yang Dipesan</h3>
            <div className="space-y-3">
              {order.data.items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center pb-3 border-b border-gray-200 last:border-b-0">
                  <div>
                    <p className="font-semibold">{item.productName}</p>
                    <p className="text-sm text-gray-600">Jumlah: {item.quantity}</p>
                  </div>
                  <p className="font-semibold">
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

          {/* Summary */}
          <div className="bg-blue-50 rounded-lg p-4 mb-8">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold">Total Pembayaran</span>
              <span className="text-2xl font-bold text-blue-600">{formattedTotal}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="text-sm text-gray-600 mb-8">
            <p>
              <strong>Metode Pembayaran:</strong> {order.data.paymentMethod.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Next Steps */}
        <div className="max-w-2xl mx-auto bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="font-bold text-blue-900 mb-4">Langkah Selanjutnya</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start gap-3">
              <span className="font-bold">1.</span>
              <span>Kami akan mengirimkan email konfirmasi ke {order.data.customerEmail}</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold">2.</span>
              <span>Pesanan Anda akan diproses dan disiapkan untuk pengiriman</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold">3.</span>
              <span>Anda akan menerima notifikasi pengiriman dengan nomor tracking</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="font-bold">4.</span>
              <span>Pesanan akan tiba dalam 3-5 hari kerja</span>
            </li>
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="max-w-2xl mx-auto flex gap-4 flex-col sm:flex-row">
          <Link href="/orders" className="flex-1">
            <Button className="w-full bg-blue-600 text-white hover:bg-blue-700 py-3">
              Lihat Pesanan Saya
            </Button>
          </Link>
          <Link href="/products" className="flex-1">
            <Button variant="outline" className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 py-3">
              Lanjut Belanja
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
