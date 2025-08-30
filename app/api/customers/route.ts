import { getCustomers } from '@/lib/services/supabase-api'
import { NextRequest, NextResponse } from 'next/server'

/**
 * Customers API Routes
 * Handles operations for customer management
 */

/**
 * GET /api/customers
 * Fetch customers with optional filtering
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Parse query parameters
    const filters = {
      search: searchParams.get('search') || undefined,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : undefined,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : undefined,
    }

    // Remove undefined values
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, value]) => value !== undefined)
    )

    const customers = await getCustomers(cleanFilters)
    
    return NextResponse.json({
      success: true,
      data: customers,
      count: customers.length,
    })
  } catch (error) {
    console.error('Error in GET /api/customers:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch customers',
      },
      { status: 500 }
    )
  }
}
