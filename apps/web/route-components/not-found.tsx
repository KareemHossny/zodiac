import Link from 'next/link';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div className="bg-[#F8F6F2] min-h-screen pt-16 flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[10px] tracking-[0.3em] text-[#C7A97B] font-semibold uppercase mb-4">Page Not Found</p>
          <h1 className="font-serif font-bold text-[80px] leading-none text-[#111111] mb-4">404</h1>
          <p className="text-sm text-[#666] leading-relaxed mb-10">
            The page you're looking for doesn't exist or has been moved. Let's get you back to something great.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/">
              <button className="bg-[#111111] text-white text-xs font-semibold tracking-[0.15em] px-8 py-3.5 hover:bg-[#333] transition-colors">
                BACK TO HOME
              </button>
            </Link>
            <Link href="/shop">
              <button className="border border-[#111111] text-[#111111] text-xs font-semibold tracking-[0.15em] px-8 py-3.5 hover:bg-[#111] hover:text-white transition-colors">
                SHOP COLLECTION
              </button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

