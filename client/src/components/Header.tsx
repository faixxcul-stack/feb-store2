import { Link } from "wouter";
import { ShoppingCart, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const cartItems = trpc.cart.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const cartCount = cartItems.data?.length || 0;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="text-2xl font-bold text-gradient">FEB MERCH</div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link href="/products" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Produk
            </Link>
            <Link href="/products?category=fashion" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Fashion
            </Link>
            <Link href="/products?category=atk" className="text-gray-700 hover:text-blue-600 font-medium transition">
              ATK
            </Link>
            <Link href="/products?category=merch" className="text-gray-700 hover:text-blue-600 font-medium transition">
              Merch
            </Link>
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-4">
            {/* Cart Icon */}
            <Link href="/cart" className="relative">
              <ShoppingCart className="w-6 h-6 text-gray-700 hover:text-blue-600 transition" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth Section */}
            {isAuthenticated ? (
              <div className="hidden md:flex items-center gap-3">
                <Link href="/orders" className="text-gray-700 hover:text-blue-600 font-medium transition">
                  Pesanan
                </Link>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                  className="text-gray-700 border-gray-300 hover:bg-gray-50"
                >
                  Keluar
                </Button>
              </div>
            ) : (
              <Button
                size="sm"
                className="hidden md:inline-flex bg-blue-600 text-white hover:bg-blue-700"
                onClick={() => {
                  const loginUrl = getLoginUrl();
                  if (loginUrl) window.location.href = loginUrl;
                }}
              >
                Masuk
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 border-t border-gray-200">
            <div className="flex flex-col gap-3 pt-4">
              <Link href="/products" className="text-gray-700 hover:text-blue-600 font-medium">
                Produk
              </Link>
              <Link href="/products?category=fashion" className="text-gray-700 hover:text-blue-600 font-medium">
                Fashion
              </Link>
              <Link href="/products?category=atk" className="text-gray-700 hover:text-blue-600 font-medium">
                ATK
              </Link>
              <Link href="/products?category=merch" className="text-gray-700 hover:text-blue-600 font-medium">
                Merch
              </Link>
              {isAuthenticated && (
                <>
                  <Link href="/orders" className="text-gray-700 hover:text-blue-600 font-medium">
                    Pesanan
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => logout()}
                    className="text-gray-700 border-gray-300 hover:bg-gray-50 w-full"
                  >
                    Keluar
                  </Button>
                </>
              )}
              {!isAuthenticated && (
                <Button
                  size="sm"
                  className="w-full bg-blue-600 text-white hover:bg-blue-700"
                  onClick={() => {
                    const loginUrl = getLoginUrl();
                    if (loginUrl) window.location.href = loginUrl;
                  }}
                >
                  Masuk
                </Button>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
