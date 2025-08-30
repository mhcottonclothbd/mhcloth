import { Product, Category } from '@/types'
import { DASHBOARD_CONFIG } from '@/lib/dashboard-config'

/**
 * Mock product data to replace Supabase database
 * This file provides static product data for the application
 * Updated to use real product ID from database to fix foreign key constraints
 */

// Mock categories
export const mockCategories: Category[] = [
  {
    id: 'cat-1',
    name: 'Men',
    description: 'Premium clothing for men',
    image_url: 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=500&h=500&fit=crop'
  },
  {
    id: 'cat-2',
    name: 'Women',
    description: 'Stylish clothing for women',
    image_url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&h=500&fit=crop'
  },
  {
    id: 'cat-3',
    name: 'Kids',
    description: 'Comfortable clothing for kids',
    image_url: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&h=500&fit=crop'
  },
  {
    id: 'cat-4',
    name: 'Accessories',
    description: 'Stylish accessories to complete your look',
    image_url: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=500&h=500&fit=crop'
  },
  {
    id: 'cat-5',
    name: 'On Sale',
    description: 'Special discounts on premium items',
    image_url: 'https://images.unsplash.com/photo-1607083206968-13611e3d76db?w=500&h=500&fit=crop'
  }
]

// Mock products - Updated to use real product ID from database
export const mockProducts: Product[] = [
  {
    id: '8a6a749e-75e4-4e8a-8c3c-ceb108a41698', // Real product ID from database
    name: 'Finch Sweatshirt Forest Green',
    description: 'The Finch Sweatshirt Forest Green is a crewneck designed for movement, durability, and lived-in comfort. Cut from heavyweight 400gsm organic cotton and garment-washed for a softened, worn-from-day-one feel.',
    price: 3000,
    original_price: 13000,
    image_url: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500&h=500&fit=crop',
    image_urls: [
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=500&h=500&fit=crop',
      'https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=500&h=500&fit=crop'
    ],
    category: 'mens',
    sku: 'QAZ12',
    stock_quantity: 10,
    low_stock_threshold: 5,
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Olive'],
    brand: '&sons',
    status: 'active',
    is_featured: true,
    is_on_sale: false,
    tags: ['sweatshirt', 'casual', 'cotton'],
    created_at: '2025-08-18T16:33:22.630586+00:00',
    updated_at: '2025-08-25T10:55:02.036584+00:00'
  }
  // Note: Only one product available in database currently
  // Additional products can be added through admin panel
]

// Helper functions for product operations
export function getProductsByCategory(category: string): Product[] {
  return mockProducts.filter(product => 
    product.category.toLowerCase() === category.toLowerCase()
  )
}

export function searchProducts(query: string): Product[] {
  const searchTerm = query.toLowerCase()
  return mockProducts.filter(product =>
    product.name.toLowerCase().includes(searchTerm) ||
    product.description.toLowerCase().includes(searchTerm) ||
    (product.tags && product.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
  )
}

export function getFeaturedProducts(): Product[] {
  return mockProducts.filter(product => product.is_featured)
}

export function getOnSaleProducts(): Product[] {
  return mockProducts.filter(product => product.is_on_sale)
}

export function getProductById(id: string): Product | undefined {
  return mockProducts.find(product => product.id === id)
}

export function getProductsByGender(gender: 'mens' | 'womens' | 'kids'): Product[] {
  return mockProducts.filter(product => product.category.toLowerCase() === gender.toLowerCase())
}