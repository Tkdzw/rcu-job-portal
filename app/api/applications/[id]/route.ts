import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionFromRequest } from '@/lib/auth'
import { statusUpdateSchema, reviewSchema } from '@/lib/validations'

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const application = await prisma.application.findUnique({
      where: { id: params.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, resumeUrl: true } },
        job: true,
        reviews: {
          include: { hr: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!application) {
      return NextResponse.json({ success: false, error: 'Application not found' }, { status: 404 })
    }

    // Users can only see their own applications
    if (session.role === 'USER' && application.userId !== session.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ success: true, data: application })
  } catch (error) {
    console.error('[APPLICATION GET]', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session || (session.role !== 'HR' && session.role !== 'ADMIN')) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 })
    }

    const body = await req.json()

    // Handle status update
    if (body.status) {
      const result = statusUpdateSchema.safeParse(body)
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error.errors[0].message },
          { status: 400 }
        )
      }

      const updated = await prisma.application.update({
        where: { id: params.id },
        data: { status: result.data.status },
      })
      return NextResponse.json({ success: true, data: updated })
    }

    // Handle notes/review
    if (body.notes) {
      const result = reviewSchema.safeParse(body)
      if (!result.success) {
        return NextResponse.json(
          { success: false, error: result.error.errors[0].message },
          { status: 400 }
        )
      }

      const review = await prisma.review.create({
        data: {
          applicationId: params.id,
          hrId: session.id,
          notes: result.data.notes,
        },
      })
      return NextResponse.json({ success: true, data: review })
    }

    return NextResponse.json({ success: false, error: 'No valid update fields' }, { status: 400 })
  } catch (error) {
    console.error('[APPLICATION PATCH]', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
