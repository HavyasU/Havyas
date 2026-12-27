"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/havyas-u-1220b3230/",
  },
  {
    label: "GitHub",
    href: "https://github.com/HavyasU",
  },
  {
    label: "Email",
    href: "mailto:havyasu2005@gmail.com",
  },
  {
    label: "WhatsApp",
    href: "https://api.whatsapp.com/send?phone=7483989780&text=Hey%2C%20I%20would%20like%20to%20connect%20with%20you%21",
  },
];

export default function Footer() {
  const pathname = usePathname();

  // Hide Footer on Admin routes
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="bg-[#030712] text-white border-t border-[#1f2937]">
      <div className="max-w-[1200px] mx-auto px-6 md:px-12 lg:px-[72px] pt-16 pb-12 space-y-14">
        {/* Top Wordmark + Tagline */}
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-block text-[34px] font-bold tracking-[-0.03em] text-white"
          >
            havyas<span className="text-[#6b7280]">.</span>
          </Link>
          <p className="text-[18px] md:text-[22px] text-[#e5e7eb] leading-[1.35] max-w-2xl">
            Full-stack web &amp; mobile developer crafting scalable digital
            products from Mangalore, India.
          </p>
        </div>

        {/* Social Pills Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {socialLinks.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={
                item.href.startsWith("http")
                  ? "noopener noreferrer"
                  : undefined
              }
              className="flex items-center justify-center gap-2 rounded-full border border-[#4b5563] px-5 py-2.5 text-[15px] font-medium text-white hover:border-white hover:bg-white hover:text-[#030712] transition-colors"
            >
              <span>{item.label}</span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </a>
          ))}
        </div>

        {/* Middle Links + Direct Contact Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pt-2">
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[20px] font-semibold text-[#6b7280]">
              Navigation
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[15px] font-medium text-white">
              <Link
                href="/#about"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                About Me
              </Link>
              <Link
                href="/#projects"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                Selected Works
              </Link>
              <Link
                href="/projects"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                All Projects
              </Link>
              <Link
                href="/#services"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                Services
              </Link>
              <Link
                href="/#experience"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                Experience
              </Link>
              <Link
                href="/#contact"
                className="hover:text-[#aeb2ba] transition-colors"
              >
                Contact
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <p className="text-[20px] font-semibold text-[#6b7280]">
              Stay connected w/ me.
            </p>
            <a
              href="mailto:havyasu2005@gmail.com"
              className="flex items-center justify-between border-b border-white/80 pb-4 text-[16px] text-[#d1d5db] hover:text-white hover:border-white transition-colors group"
            >
              <span>havyasu2005@gmail.com</span>
              <ArrowUpRight className="w-5 h-5 text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </a>
            <p className="text-sm text-[#6b7280]">
              +91 7483989780 &middot; Mangalore, Karnataka
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-4 border-t border-[#1f2937] flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[#6b7280]">
          <p>
            &copy; {new Date().getFullYear()} Havyas U. All rights reserved.
          </p>
          <p>Designed &amp; engineered with precision.</p>
        </div>
      </div>
    </footer>
  );
}
