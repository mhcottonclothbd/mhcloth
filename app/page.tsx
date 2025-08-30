import { Metadata } from 'next'
import HeroSection from './home/widget/HeroSection'
import FeaturedProducts from './home/widget/FeaturedProducts'
import OnSale from './home/widget/OnSale'
import NewArrivals from './home/widget/NewArrivals'
import AboutPreview from './home/widget/AboutPreview'
import Newsletter from './home/widget/Newsletter'

export const metadata: Metadata = {
  title: 'MHCloth - Modern E-commerce',
  description: 'Modern e-commerce platform for clothing and fashion',
}

/**
 * Root page that renders home content directly
 * This avoids redirect issues and provides better performance
 */
export default function RootPage() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#f8f6f3' }}>
      <HeroSection />
      <FeaturedProducts />
      <NewArrivals />
      <OnSale />
      <AboutPreview />
      <Newsletter />
    </div>
  )
}
