'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronDown, Heart, LogOut, Menu, Search, ShoppingBag, User as UserIcon, X } from 'lucide-react'
import { useCart } from '@/hooks/useCart'
import { useWishlist } from '@/hooks/useWishlist'
import { getAuthToken, getCurrentUser, logout } from '@/services/auth'
import { User } from '@/types'

const navItems = [
  { href: '/shop', label: 'Shop', hasMenu: true },
  { href: '/shop', label: 'Categories', hasMenu: true },
  { href: '/about', label: 'Our story', hasMenu: false },
  { href: '/contact', label: 'Contact', hasMenu: false },
]

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const router = useRouter()
  const pathname = usePathname()
  const { itemCount } = useCart()
  const { productIds } = useWishlist()

  useEffect(() => { if (getAuthToken()) setUser(getCurrentUser()) }, [])
  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 120)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  const handleLogout = () => {
    logout()
    setUser(null)
    setIsDropdownOpen(false)
    router.push('/')
  }

  const NavLinks = ({ compact = false }: { compact?: boolean }) => (
    <nav
      className={`flex items-center ${
        compact
          ? 'gap-6'
          : 'justify-center gap-9'
      } text-sm font-semibold`}
    >
      {navItems.map((item) => (
        <Link
          key={item.label}
          href={item.href}
          className={`
            flex items-center gap-1
            transition
            hover:text-[#d69b21]
            ${
              pathname === item.href && item.label === 'Shop'
                ? 'text-[#d69b21]'
                : ''
            }
          `}
        >
          {item.label}
  
          {item.hasMenu && (
            <ChevronDown
              size={compact ? 13 : 14}
              strokeWidth={2}
            />
          )}
        </Link>
      ))}
    </nav>
  )

  const CartBadge = () => itemCount > 0 ? <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#d69b21] px-1 text-[9px] font-black text-[#2f1b16]">{itemCount > 9 ? '9+' : itemCount}</span> : null
  const WishlistBadge = () => productIds.length > 0 ? <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-[#d69b21] px-1 text-[9px] font-black text-[#2f1b16]">{productIds.length > 9 ? '9+' : productIds.length}</span> : null

  const AccountMenu = ({ dark = false }: { dark?: boolean }) => user ? <div className="relative hidden sm:block"><button onClick={() => setIsDropdownOpen((value) => !value)} className={`flex max-w-32 items-center gap-2 truncate rounded p-2 text-sm font-semibold ${dark ? 'hover:bg-white/10' : 'hover:bg-[#f6eedf]'}`}><UserIcon size={18} /><span className="truncate">{user.name}</span></button>{isDropdownOpen && <div className="absolute right-0 mt-3 w-48 overflow-hidden rounded-md border border-[#e7ddd2] bg-white text-[#2f1b16] shadow-xl"><Link href="/profile" className="block px-4 py-3 text-sm hover:bg-[#f6eedf]">My profile</Link><Link href="/orders" className="block px-4 py-3 text-sm hover:bg-[#f6eedf]">My orders</Link><button onClick={handleLogout} className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm text-red-700 hover:bg-red-50"><LogOut size={16} /> Logout</button></div>}</div> : <Link href="/login" className={`hidden rounded border px-3 py-1.5 text-sm font-semibold transition sm:block ${dark ? 'border-white/40 hover:border-[#d69b21] hover:text-[#d69b21]' : 'border-[#d9c8b8] text-[#4a2a22] hover:border-[#4a2a22]'}`}>Login</Link>

  return <header className="relative z-50 text-[#2f1b16]">
    return (
      <>
        {/* =========================================
            FIXED ANNOUNCEMENT BAR
        ========================================= */}
        <div className="fixed inset-x-0 top-0 z-[60] h-9 bg-[#0094d9]">
          <div className="container-custom flex h-full items-center justify-center">
            <p className="text-[9px] font-bold tracking-wide text-white">
              ❤️ Free delivery on orders above ₹499 · Extra savings on prepaid orders ❤️
            </p>
          </div>
        </div>

        {/* =========================================
            DESKTOP NORMAL HEADER
            Visible when page is at the top
        ========================================= */}
        <header className="hidden bg-white pt-9 lg:block">
          {/* Logo + Search row */}
          <div className="container-custom grid h-[78px] grid-cols-[1fr_auto_1fr] items-center gap-6">
            {/* Left */}
            <div />

            {/* Logo */}
            <Link
              href="/"
              className="flex items-center justify-center"
            >
              <Image
                src="/images/logo.png"
                alt="Hangrow"
                width={180}
                height={50}
                priority
                className="h-14 w-auto"
              />
            </Link>

            {/* Right */}
            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/shop"
                aria-label="Search products"
                className="flex w-48 items-center gap-2 rounded-md border border-[#e7ddd2] bg-white px-3 py-2 text-sm text-[#70635e] transition hover:border-[#d9c8b8]"
              >
                <Search size={16} />
                Search snacks
              </Link>

              <AccountMenu />

              <Link
                href="/wishlist"
                aria-label={`Wishlist with ${productIds.length} items`}
                className="relative rounded p-2 hover:bg-[#f6eedf]"
              >
                <Heart size={20} />
                <WishlistBadge />
              </Link>

              <Link
                href="/cart"
                aria-label={`Cart with ${itemCount} items`}
                className="relative rounded p-2 hover:bg-[#f6eedf]"
              >
                <ShoppingBag size={21} />
                <CartBadge />
              </Link>
            </div>
          </div>

          {/* =========================================
              NORMAL NAVIGATION
              This is what appears in screenshot #1
          ========================================= */}
          <div className="border-t border-[#e7ddd2] border-b border-[#e7ddd2]">
            <div className="container-custom flex h-12 items-center justify-center">
              <NavLinks />
            </div>
          </div>
        </header>

        {/* =========================================
            MOBILE HEADER
        ========================================= */}
        <div className="border-b border-[#e7ddd2] bg-[#fffcf7] pt-9 lg:hidden">
          <div className="container-custom flex h-16 items-center justify-between">
            <Link href="/" className="flex items-center">
              <Image
                src="/images/logo.png"
                alt="Hangrow"
                width={156}
                height={44}
                priority
                className="h-12 w-auto"
              />
            </Link>

            <div className="flex items-center gap-1">
              <Link
                href="/shop"
                aria-label="Search products"
                className="rounded p-2 hover:bg-[#f6eedf]"
              >
                <Search size={20} />
              </Link>

              <Link
                href="/wishlist"
                aria-label={`Wishlist with ${productIds.length} items`}
                className="relative rounded p-2 hover:bg-[#f6eedf]"
              >
                <Heart size={20} />
                <WishlistBadge />
              </Link>

              <Link
                href="/cart"
                aria-label={`Cart with ${itemCount} items`}
                className="relative rounded p-2 hover:bg-[#f6eedf]"
              >
                <ShoppingBag size={21} />
                <CartBadge />
              </Link>

              <button
                onClick={() => setIsMenuOpen((value) => !value)}
                aria-label="Toggle menu"
                className="rounded p-2 hover:bg-[#f6eedf]"
              >
                {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <nav className="border-b border-[#e7ddd2] bg-white px-4 py-3 lg:hidden">
            {navItems.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setIsMenuOpen(false)}
                className="block rounded px-3 py-3 text-sm font-semibold hover:bg-[#f6eedf]"
              >
                {item.label}
              </Link>
            ))}

            {user ? (
              <>
                <Link
                  href="/profile"
                  className="block rounded px-3 py-3 text-sm font-semibold hover:bg-[#f6eedf]"
                >
                  My profile
                </Link>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2 rounded px-3 py-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Logout
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="mt-2 block rounded bg-[#d69b21] px-3 py-3 text-center text-sm font-bold text-[#2f1b16]"
              >
                Login
              </Link>
            )}
          </nav>
        )}

        {/* =========================================
            SCROLL NAVBAR
            Appears underneath announcement bar
            This matches screenshot #2
        ========================================= */}
        <div
          className={`
            fixed
            inset-x-0
            top-9
            z-50
            hidden
            h-14
            bg-[#3b241f]
            text-white
            shadow-[0_3px_12px_rgba(0,0,0,.15)]
            transition-transform
            duration-300
            lg:block
            ${isScrolled ? 'translate-y-0' : '-translate-y-full'}
          `}
        >
          <div className="container-custom flex h-full items-center">
            {/* Logo */}
            <Link
              href="/"
              className="flex h-full shrink-0 items-center"
            >
              <Image
                src="/images/logo.png"
                alt="Hangrow"
                width={140}
                height={40}
                priority
                className="h-10 w-auto"
              />
            </Link>

            {/* Navigation */}
            <div className="ml-auto mr-8">
              <NavLinks compact />
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-1">
              <Link
                href="/shop"
                aria-label="Search products"
                className="flex h-7 w-40 items-center gap-2 rounded-sm bg-white px-2 text-[11px] text-[#70635e]"
              >
                <Search size={13} />
                Search snacks
              </Link>

              <AccountMenu dark />

              <Link
                href="/wishlist"
                aria-label={`Wishlist with ${productIds.length} items`}
                className="relative rounded p-1.5 hover:bg-white/10"
              >
                <Heart size={17} />
                <WishlistBadge />
              </Link>

              <Link
                href="/cart"
                aria-label={`Cart with ${itemCount} items`}
                className="relative rounded p-1.5 hover:bg-white/10"
              >
                <ShoppingBag size={18} />
                <CartBadge />
              </Link>
            </div>
          </div>
        </div>
      </>
    )
  </header>
}
