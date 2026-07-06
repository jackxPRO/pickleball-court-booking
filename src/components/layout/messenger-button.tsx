"use client";

import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";

/**
 * Floating Facebook Messenger button, present on every public page.
 */
export function MessengerButton({ href }: { href: string }) {
  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on Messenger"
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ delay: 0.6, type: "spring" }}
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#00B2FF] to-[#006AFF] text-white shadow-lg shadow-blue-500/30"
    >
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400/40" />
      <MessageCircle size={26} className="relative" fill="white" />
    </motion.a>
  );
}
