import { getOrderById, updateOrderStatus, updatePaymentStatus, deleteOrder } from '@/lib/services/supabase-api'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

/**
 * Individual Order API Routes
 * Handles operations for specific orders
 */

// Validation schema for order updates (status and/or payment_status)
const updateOrderPatchSchema = z
  .object({
    status: z
      .enum(['pending', 'processing', 'shipped', 'delivered', 'cancelled'])
      .optional(),
    payment_status: z
      .enum(['pending', 'paid', 'failed', 'refunded'])
      .optional(),
  })
  .refine((data) => data.status !== undefined || data.payment_status !== undefined, {
    message: 'At least one of status or payment_status must be provided',
    path: ['status'],
  })

/**
 * GET /api/orders/[id]
 * Fetch a specific order by ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order ID is required',
        },
        { status: 400 }
      )
    }

    const order = await getOrderById(id)
    
    if (!order) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order not found',
        },
        { status: 404 }
      )
    }
    
    return NextResponse.json({
      success: true,
      data: order,
    })
  } catch (error) {
    console.error('Error in GET /api/orders/[id]:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch order',
      },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/orders/[id]
 * Update order status
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order ID is required',
        },
        { status: 400 }
      )
    }

    const body = await request.json()
    
    // Validate request body (can include status and/or payment_status)
    const { status, payment_status } = updateOrderPatchSchema.parse(body)
    
    // Check if order exists
    const existingOrder = await getOrderById(id)
    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order not found',
        },
        { status: 404 }
      )
    }
    
    // Update fields
    let updatedOrder = existingOrder
    if (status) {
      updatedOrder = await updateOrderStatus(id, status)
    }
    if (payment_status) {
      updatedOrder = await updatePaymentStatus(id, payment_status)
    }
    
    return NextResponse.json({
      success: true,
      data: updatedOrder,
      message:
        status && payment_status
          ? `Order updated: status -> ${status}, payment -> ${payment_status}`
          : status
          ? `Order status updated to ${status}`
          : `Payment status updated to ${payment_status}`,
    })
  } catch (error) {
    console.error('Error in PATCH /api/orders/[id]:', error)
    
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
        error: error instanceof Error ? error.message : 'Failed to update order',
      },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/orders/[id]
 * Delete a specific order by ID
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    
    if (!id) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order ID is required',
        },
        { status: 400 }
      )
    }

    // Check if order exists
    const existingOrder = await getOrderById(id)
    if (!existingOrder) {
      return NextResponse.json(
        {
          success: false,
          error: 'Order not found',
        },
        { status: 404 }
      )
    }
    
    // Delete the order
    await deleteOrder(id)
    
    return NextResponse.json({
      success: true,
      message: 'Order deleted successfully',
    })
  } catch (error) {
    console.error('Error in DELETE /api/orders/[id]:', error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete order',
      },
      { status: 500 }
    )
  }
}