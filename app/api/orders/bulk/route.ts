import { bulkDeleteOrders } from '@/lib/services/supabase-api'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

/**
 * Bulk Orders API Routes
 * Handles bulk operations for orders
 */

// Validation schema for bulk delete
const bulkDeleteSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'At least one order ID is required'),
})

/**
 * DELETE /api/orders/bulk
 * Bulk delete orders
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate request body
    const validatedData = bulkDeleteSchema.parse(body)
    
    // Delete orders
    await bulkDeleteOrders(validatedData.ids)
    
    return NextResponse.json(
      {
        success: true,
        message: `${validatedData.ids.length} order(s) deleted successfully`,
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error in DELETE /api/orders/bulk:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Validation error',
          details: error.issues,
        },
        { status: 400 }
      )
    }
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete orders',
      },
      { status: 500 }
    )
  }
}
