import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const cartItems = trpc.cart.list.useQuery();
  const createOrder = trpc.orders.create.useMutation();

  const [formData, setFormData] = useState({
    customerName: user?.name || "",
    customerEmail: user?.email || "",
    customerPhone: "",
    shippingAddress: "",
    paymentMethod: "qris",
    notes: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = cartItems.data?.reduce((sum, item) => {
    return sum + (item.product?.price || 0) * item.quantity;
  }, 0) || 0;

  const formattedTotal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(total);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.customerName || !formData.customerEmail || !formData.customerPhone || !formData.shippingAddress) {
      toast.error("Silakan isi semua field yang diperlukan");
      return;
    }

    if (!cartItems.data || cartItems.data.length === 0) {
      toast.error("Keranjang kosong");
      return;
    }

    setIsSubmitting(true);

    try {
      const order = await createOrder.mutateAsync(formData);
      toast.success("Pesanan berhasil dibuat!");
      setLocation(`/payment/${order.id}`);
    } catch (error: any) {
      toast.error(error.message || "Gagal membuat pesanan");
      setIsSubmitting(false);
    }
  };

  if (cartItems.isLoading) {
    return (
      <div className="container py-12">
        <p className="text-gray-600">Memuat...</p>
      </div>
    );
  }

  if (!cartItems.data || cartItems.data.length === 0) {
    return (
      <div className="container py-12">
        <p className="text-gray-600 mb-4">Keranjang kosong</p>
        <Link href="/products">
          <Button className="bg-blue-600 text-white hover:bg-blue-700">
            Kembali Belanja
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8">
        {/* Header */}
        <Link href="/cart" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8">
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Keranjang
        </Link>

        <h1 className="text-4xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <div className="bg-white rounded-lg p-6 shadow-card">
                <h2 className="text-xl font-bold mb-4">Informasi Pribadi</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="customerEmail"
                      value={formData.customerEmail}
                      onChange={handleInputChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">
                      Nomor Telepon *
                    </label>
                    <input
                      type="tel"
                      name="customerPhone"
                      value={formData.customerPhone}
                      onChange={handleInputChange}
                      required
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="bg-white rounded-lg p-6 shadow-card">
                <h2 className="text-xl font-bold mb-4">Alamat Pengiriman</h2>
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Alamat Lengkap *
                  </label>
                  <textarea
                    name="shippingAddress"
                    value={formData.shippingAddress}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    placeholder="Jalan, Nomor Rumah, Kota, Provinsi, Kode Pos"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="bg-white rounded-lg p-6 shadow-card">
                <h2 className="text-xl font-bold mb-4">Metode Pembayaran</h2>
                <div className="space-y-3">
                  {[
                    { value: "qris", label: "QRIS" },
                    { value: "gopay", label: "GoPay" },
                    { value: "shopeepay", label: "ShopeePay" },
                    { value: "ovo", label: "OVO" },
                    { value: "bca", label: "Transfer Bank BCA" },
                    { value: "mandiri", label: "Transfer Bank Mandiri" },
                    { value: "bri", label: "Transfer Bank BRI" },
                  ].map((method) => (
                    <label key={method.value} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={formData.paymentMethod === method.value}
                        onChange={handleInputChange}
                        className="w-4 h-4"
                      />
                      <span className="text-gray-700">{method.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div className="bg-white rounded-lg p-6 shadow-card">
                <h2 className="text-xl font-bold mb-4">Catatan (Opsional)</h2>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Tambahkan catatan untuk pesanan Anda..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-blue-600 text-white hover:bg-blue-700 py-3 text-lg disabled:bg-gray-400"
              >
                {isSubmitting ? "Memproses..." : "Lanjut ke Pembayaran"}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-card sticky top-20">
              <h2 className="text-xl font-bold mb-6">Ringkasan Pesanan</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-gray-200">
                {cartItems.data.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.product?.name} x {item.quantity}
                    </span>
                    <span className="font-semibold">
                      {new Intl.NumberFormat("id-ID", {
                        style: "currency",
                        currency: "IDR",
                        minimumFractionDigits: 0,
                      }).format((item.product?.price || 0) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">{formattedTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Pengiriman</span>
                  <span className="font-semibold text-green-600">Gratis</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-600">{formattedTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
