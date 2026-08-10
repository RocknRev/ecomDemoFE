'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ProductGrid } from '@/components/ProductGrid'
import { useProducts } from '@/hooks/useProducts'
import { getShopCategories } from '@/services/categories'
import { ApiResponse } from '@/services/types/backend'
import { Product } from '@/types'
import api, { unwrapApiResponse } from '@/services/apiClient'
import { getProductsPage } from '@/services/products'
import Link from 'next/link'

const featuredSlides = [
  { title: 'Mini Thins', flavor: 'Cream N Onion', copy: 'A light, crunchy corn snack with a creamy onion twist.', image: '/images/hncream-onion.jpg', href: '/shop', tone: 'from-emerald-950/80 to-emerald-600/30' },
  { title: 'Hangrow Thins', flavor: 'Lime N Lemon', copy: 'Zesty citrus flavour with the satisfying crunch of puffed thins.', image: '/images/hh6.jpg', href: '/shop', tone: 'from-lime-950/80 to-lime-600/30' },
  { title: 'Hangrow Thins', flavor: 'Cheese Magic', copy: 'A bold cheesy crunch for every snack break.', image: '/images/hh2.jpg', href: '/shop', tone: 'from-orange-950/80 to-orange-600/30' },
]

export default function ShopPage() {
  const [selectedCategory, setSelectedCategory] = useState('All Products')
  const [categories, setCategories] = useState<string[]>(['All Products'])
  const [priceRange, setPriceRange] = useState<number[]>([])
  const [minRating, setMinRating] = useState<number | null>(null)
  const [sortBy, setSortBy] = useState('newest')
  const [activeSlide, setActiveSlide] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % featuredSlides.length), 5000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    getShopCategories()
      .then(setCategories)
      .catch(() => setCategories(['All Products']))
  }, [])

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadProducts()
  }, [selectedCategory])

  const loadProducts = async () => {
    try {
      setLoading(true)
  
      let categoryId: number | undefined
  
      if (selectedCategory !== 'All Products') {
        const response = await api.get<
          ApiResponse<Array<{ id: number; name: string }>>
        >('/categories')
  
        const categories = unwrapApiResponse(response)
  
        categoryId = categories.find(
          c => c.name === selectedCategory
        )?.id
      }
  
      const result = await getProductsPage({
        page: 0,
        size: 100,
        categoryId,
      })
  
      setProducts(result.data)
    } finally {
      setLoading(false)
    }
  }
  
  // // Filter products
  // const filteredProducts = products
  //   .filter(p => {
  //     if (priceRange.length > 0) {
  //       const price = p.price
  //       return priceRange.some(range => {
  //         if (range === 0) return price <= 25
  //         if (range === 1) return price > 25 && price <= 50
  //         if (range === 2) return price > 50
  //         return true
  //       })
  //     }
  //     return true
  //   })
  //   .filter(p => {
  //     if (minRating !== null) return p.rating >= minRating
  //     return true
  //   })
  //   .sort((a, b) => {
  //     if (sortBy === 'newest') return 0
  //     if (sortBy === 'price-low') return a.price - b.price
  //     if (sortBy === 'price-high') return b.price - a.price
  //     if (sortBy === 'rating') return b.rating - a.rating
  //     return 0
  //   })
  const displayedProducts = [...products].sort((a, b) => {
    if (sortBy === 'newest') return 0
    if (sortBy === 'price-low') return a.price - b.price
    if (sortBy === 'price-high') return b.price - a.price
    if (sortBy === 'rating') return b.rating - a.rating
    return 0
  })

  const togglePriceRange = (range: number) => {
    setPriceRange(prev =>
      prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]
    )
  }

  const toggleRating = (rating: number) => {
    setMinRating(minRating === rating ? null : rating)
  }

  return (
    <div className="min-h-screen bg-[#fffcf7] text-[#2f1b16] flex flex-col">
      <Header />

      <main className="flex-1">
        <section className="container-custom pt-8">
          <div className="relative min-h-[320px] overflow-hidden border border-[#e7ddd2] bg-[#4a2a22] shadow-[0_8px_28px_rgba(47,27,22,.12)]">
            {featuredSlides.map((slide, index) => (
              <div key={slide.flavor} className={`absolute inset-0 transition-opacity duration-700 ${activeSlide === index ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                <img src={slide.image} alt={`${slide.title} ${slide.flavor}`} className="absolute inset-0 w-full h-full object-cover object-center" />
                <div className={`absolute inset-0 bg-gradient-to-r ${slide.tone}`} />
                <div className="relative h-full min-h-[320px] flex items-center px-7 sm:px-12 text-white max-w-xl"><div><p className="mb-3 inline-flex bg-[#eba11d] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#2f1b16]">Best seller</p><h2 className="text-4xl sm:text-5xl font-bold tracking-[-.04em] mb-2">{slide.title}</h2><p className="text-xl font-semibold mb-4 text-[#f7d586]">{slide.flavor}</p><p className="text-white/90 mb-7">{slide.copy}</p><Link href={slide.href} className="inline-block rounded-md bg-[#eba11d] px-5 py-3 font-bold text-[#2f1b16] hover:bg-[#c97c08]">Shop now</Link></div></div>
              </div>
            ))}
            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">{featuredSlides.map((slide, index) => <button key={slide.flavor} aria-label={`Show ${slide.flavor}`} onClick={() => setActiveSlide(index)} className={`h-2.5 rounded-full transition-all ${activeSlide === index ? 'w-7 bg-white' : 'w-2.5 bg-white/60'}`} />)}</div>
          </div>
        </section>
        {/* Header */}
        <section className="container-custom py-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="section-eyebrow mb-4 block">Browse the collection</span>
            <h1 className="page-title mb-4">
              Shop all snacks
            </h1>
            <p className="text-lg text-gray-700 font-medium">
              Explore Hangrow's crunchy Thins and Mini Thins collection.
            </p>
          </motion.div>
        </section>

        {/* Filters and Products */}
        <section className="container-custom pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar Filters */}
            <aside className="lg:col-span-1 hidden">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-md border border-[#e7ddd2] bg-white space-y-4 p-5"
              >
                <h3 className="text-lg font-bold text-gray-900">Categories</h3>
                <div className="space-y-2">
                  {categories.map((category) => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`w-full text-left px-4 py-2 rounded-lg transition-all duration-200 font-medium ${
                        selectedCategory === category
                          ? 'bg-[#4a2a22] text-white'
                          : 'border border-transparent bg-white text-gray-700 hover:bg-[#f6eedf] hover:border-[#e7ddd2]'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Price Filter */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="mt-6 border-t border-[#e7ddd2] pt-6"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4">Price Range</h3>
                <div className="space-y-3 text-sm">
                  {[
                    { label: '₹0 - ₹5', value: 0 },
                    { label: '₹5 - ₹10', value: 1 },
                    { label: '₹10+', value: 2 },
                  ].map(({ label, value }) => (
                    <label key={value} className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={priceRange.includes(value)}
                        onChange={() => togglePriceRange(value)}
                        className="w-4 h-4 rounded accent-emerald-600 cursor-pointer"
                      />
                      <span className="text-gray-700 group-hover:text-emerald-600 transition-colors">
                        {label}
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Rating Filter */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="mt-6 border-t border-[#e7ddd2] pt-6"
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4">Rating</h3>
                <div className="space-y-3 text-sm">
                  {[5, 4, 3].map((stars) => (
                    <label
                      key={stars}
                      className="flex items-center gap-3 cursor-pointer group"
                    >
                      <input
                        type="radio"
                        name="rating"
                        checked={minRating === stars}
                        onChange={() => toggleRating(stars)}
                        className="w-4 h-4 accent-emerald-600 cursor-pointer"
                      />
                      <span className="text-gray-700 group-hover:text-emerald-600 transition-colors">
                        {stars}+ Stars
                      </span>
                    </label>
                  ))}
                </div>
              </motion.div>

              {/* Clear Filters */}
              {(selectedCategory !== 'All Products' || priceRange.length > 0 || minRating) && (
                <motion.button
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  onClick={() => {
                    setSelectedCategory('All Products')
                    setPriceRange([])
                    setMinRating(null)
                  }}
                  className="w-full mt-8 px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
                >
                  Clear Filters
                </motion.button>
              )}
            </aside>

            {/* Products Grid */}
            <div className="lg:col-span-3">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <p className="text-gray-700 font-medium">
                    Showing {displayedProducts.length} of {products.length} products
                  </p>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-4 py-3 border border-[#e7ddd2] rounded-md focus:outline-none focus:ring-2 focus:ring-[#eba11d]/40 font-medium bg-white text-gray-900 cursor-pointer"
                  >
                    <option value="newest">Newest</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
                <ProductGrid products={displayedProducts} isLoading={loading} />
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
