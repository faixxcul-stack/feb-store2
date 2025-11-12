import { useRoute, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";
import { Copy, CheckCircle } from "lucide-react";

export default function Payment() {
  const [, params] = useRoute("/payment/:orderId");
  const [copied, setCopied] = useState(false);

  const orderId = params?.orderId ? parseInt(params.orderId) : undefined;
  const order = trpc.orders.byId.useQuery({ id: orderId! }, { enabled: !!orderId });
  const updateOrderStatus = trpc.orders.updateStatus.useMutation();

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmPayment = async () => {
    if (!order.data) return;

    try {
      await updateOrderStatus.mutateAsync({
        orderId: order.data.id,
        status: "paid",
        paymentStatus: "completed",
      });
      toast.success("Pembayaran berhasil dikonfirmasi!");
      setTimeout(() => {
        window.location.href = `/order-confirmation/${order.data.id}`;
      }, 1500);
    } catch (error) {
      toast.error("Gagal mengkonfirmasi pembayaran");
    }
  };

  if (order.isLoading) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Memuat informasi pembayaran...</p>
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

  const paymentDetails = {
    qris: {
      title: "Pembayaran QRIS",
      description: "Scan QR code di bawah dengan aplikasi pembayaran Anda",
      instruction: "1. Buka aplikasi pembayaran Anda\n2. Pilih fitur Scan QRIS\n3. Arahkan ke QR code di bawah\n4. Konfirmasi pembayaran",
    },
    gopay: {
      title: "Pembayaran GoPay",
      description: "Transfer ke nomor GoPay berikut",
      instruction: "1. Buka aplikasi GoPay\n2. Pilih Send Money\n3. Masukkan nomor: +62812345678\n4. Masukkan jumlah dan konfirmasi",
    },
    shopeepay: {
      title: "Pembayaran ShopeePay",
      description: "Transfer ke nomor ShopeePay berikut",
      instruction: "1. Buka aplikasi Shopee\n2. Pilih ShopeePay\n3. Pilih Transfer\n4. Masukkan nomor: +62812345678",
    },
    ovo: {
      title: "Pembayaran OVO",
      description: "Transfer ke nomor OVO berikut",
      instruction: "1. Buka aplikasi OVO\n2. Pilih Send Money\n3. Masukkan nomor: +62812345678\n4. Masukkan jumlah dan konfirmasi",
    },
    bca: {
      title: "Transfer Bank BCA",
      description: "Transfer ke rekening BCA berikut",
      instruction: "Nomor Rekening: 1234567890\nAtas Nama: FEB MERCH\nBank: BCA",
    },
    mandiri: {
      title: "Transfer Bank Mandiri",
      description: "Transfer ke rekening Mandiri berikut",
      instruction: "Nomor Rekening: 1234567890\nAtas Nama: FEB MERCH\nBank: Mandiri",
    },
    bri: {
      title: "Transfer Bank BRI",
      description: "Transfer ke rekening BRI berikut",
      instruction: "Nomor Rekening: 1234567890\nAtas Nama: FEB MERCH\nBank: BRI",
    },
  };

  const currentPayment = paymentDetails[order.data.paymentMethod as keyof typeof paymentDetails] || paymentDetails.qris;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        <h1 className="text-4xl font-bold mb-8">Pembayaran</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Payment Instructions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <h2 className="text-xl font-bold mb-4">Informasi Pesanan</h2>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Nomor Pesanan</span>
                  <span className="font-semibold">{order.data.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nama Pelanggan</span>
                  <span className="font-semibold">{order.data.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold">{order.data.customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Nomor Telepon</span>
                  <span className="font-semibold">{order.data.customerPhone}</span>
                </div>
                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span>Total Pembayaran</span>
                  <span className="text-blue-600">{formattedTotal}</span>
                </div>
              </div>
            </div>

            {/* Payment Method Instructions */}
            <div className="bg-white rounded-lg p-6 shadow-card">
              <h2 className="text-xl font-bold mb-4">{currentPayment.title}</h2>
              <p className="text-gray-600 mb-6">{currentPayment.description}</p>

              {/* QR Code Placeholder */}
              {order.data.paymentMethod === "qris" && (
                <div className="bg-gray-100 rounded-lg p-8 mb-6 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-48 h-48 bg-gray-300 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <span className="text-gray-600">QR Code</span>
                    </div>
                    <p className="text-sm text-gray-600">Scan dengan aplikasi pembayaran Anda</p>
                  </div>
                </div>
              )}

              {/* Bank/E-wallet Details */}
              {(order.data.paymentMethod === "bca" ||
                order.data.paymentMethod === "mandiri" ||
                order.data.paymentMethod === "bri" ||
                order.data.paymentMethod === "gopay" ||
                order.data.paymentMethod === "shopeepay" ||
                order.data.paymentMethod === "ovo") && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm text-gray-600 mb-2">Nomor Tujuan:</p>
                      <p className="font-mono font-bold text-lg">+62812345678</p>
                      <p className="text-xs text-gray-500 mt-2">Jumlah: {formattedTotal}</p>
                    </div>
                    <button
                      onClick={() => handleCopyToClipboard("+62812345678")}
                      className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      type="button"
                    >
                      {copied ? (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          Tersalin
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Salin
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Instructions */}
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-sm font-semibold mb-3">Langkah-langkah:</p>
                <pre className="text-xs text-gray-700 whitespace-pre-wrap font-sans">
                  {currentPayment.instruction}
                </pre>
              </div>
            </div>

            {/* Confirmation Button */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800 mb-4">
                Setelah melakukan pembayaran, klik tombol di bawah untuk mengkonfirmasi pembayaran Anda.
              </p>
              <Button
                onClick={handleConfirmPayment}
                disabled={updateOrderStatus.isPending}
                className="w-full bg-green-600 text-white hover:bg-green-700 py-3 disabled:bg-gray-400"
              >
                {updateOrderStatus.isPending ? "Memproses..." : "Konfirmasi Pembayaran"}
              </Button>
            </div>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-card sticky top-20">
              <h2 className="text-xl font-bold mb-6">Ringkasan</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                {order.data.items?.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.productName} x {item.quantity}
                    </span>
                    <span className="font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formattedTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pengiriman</span>
                  <span className="font-semibold text-green-600">Gratis</span>
                </div>
              </div>

              <div className="border-t pt-4 mt-4 flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-600">{formattedTotal}</span>
              </div>

              {/* Status Badge */}
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span className="text-sm font-semibold text-yellow-700">
                    Menunggu Pembayaran
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
