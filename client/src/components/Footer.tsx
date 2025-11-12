import { Link } from "wouter";
import { Facebook, Instagram, Twitter } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="text-white text-xl font-bold mb-4">FEB MERCH</h3>
            <p className="text-sm">
              Toko merchandise resmi FEB dengan koleksi fashion, ATK, dan merchandise eksklusif.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Navigasi</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/products" className="hover:text-blue-400 transition">
                  Produk
                </Link>
              </li>
              <li>
                <Link href="/products?category=fashion" className="hover:text-blue-400 transition">
                  Fashion
                </Link>
              </li>
              <li>
                <Link href="/products?category=atk" className="hover:text-blue-400 transition">
                  ATK
                </Link>
              </li>
              <li>
                <Link href="/products?category=merch" className="hover:text-blue-400 transition">
                  Merch
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold mb-4">Layanan</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="hover:text-blue-400 transition">
                  Hubungi Kami
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition">
                  Kebijakan Privasi
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition">
                  Syarat & Ketentuan
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-blue-400 transition">
                  Pengiriman & Pengembalian
                </a>
              </li>
            </ul>
          </div>

          {/* Social Media */}
          <div>
            <h4 className="text-white font-semibold mb-4">Ikuti Kami</h4>
            <div className="flex gap-4">
              <a href="#" className="hover:text-blue-400 transition">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-blue-400 transition">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-blue-400 transition">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm">
            <p>&copy; {currentYear} FEB MERCH. Semua hak dilindungi.</p>
            <p className="text-xs text-gray-400 mt-4 md:mt-0">
              Powered by Manus
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
