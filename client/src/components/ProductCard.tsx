import { Link } from "wouter";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/types";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated } = useAuth();
  const addToCart = trpc.cart.add.useMutation();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isAuthenticated) {
      const loginUrl = getLoginUrl();
      if (loginUrl) window.location.href = loginUrl;
      return;
    }

    try {
      await addToCart.mutateAsync({
        productId: product.id,
        quantity: 1,
      });
      toast.success("Produk ditambahkan ke keranjang!");
    } catch (error) {
      toast.error("Gagal menambahkan ke keranjang");
    }
  };

  const formattedPrice = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(product.price);

  return (
    <Link href={`/products/${product.slug}`}>
      <div className="bg-white rounded-lg overflow-hidden shadow-card card-hover cursor-pointer h-full flex flex-col">
        {/* Product Image */}
        <div className="bg-gray-200 h-48 flex items-center justify-center overflow-hidden relative">
          {product.image ? (
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-gray-400 text-center">
              <div className="text-4xl mb-2">📦</div>
              <p>Gambar tidak tersedia</p>
            </div>
          )}
          {product.featured && (
            <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
              Unggulan
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="p-4 flex-1 flex flex-col">
          <h3 className="font-bold text-lg mb-2 line-clamp-2">{product.name}</h3>
          <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex-1">
            {product.description}
          </p>

          {/* Price */}
          <div className="mb-4">
            <p className="text-2xl font-bold text-blue-600">{formattedPrice}</p>
            {product.stock > 0 ? (
              <p className="text-xs text-gray-500">Stok: {product.stock}</p>
            ) : (
              <p className="text-xs text-red-500 font-semibold">Stok Habis</p>
            )}
          </div>

          {/* Add to Cart Button */}
          <Button
            onClick={handleAddToCart}
            disabled={product.stock === 0 || addToCart.isPending}
            className="w-full bg-blue-600 text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            {addToCart.isPending ? "Menambahkan..." : "Tambah ke Keranjang"}
          </Button>
        </div>
      </div>
    </Link>
  );
}
