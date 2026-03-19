import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getSessionFromRequest } from '@/lib/auth'
import { applicationSchema } from '@/lib/validations'

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const where: Record<string, unknown> = {}

    // Users see only their own applications
    if (session.role === 'USER') {
      where.userId = session.id
    }

    // HR can filter by job
    const jobId = searchParams.get('jobId')
    if (jobId && (session.role === 'HR' || session.role === 'ADMIN')) {
      where.jobId = jobId
    }

    const status = searchParams.get('status')
    if (status) where.status = status

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        skip,
        take: limit,
        orderBy: { appliedAt: 'desc' },
        include: {
          user: {
            select: { id: true, name: true, email: true, phone: true, resumeUrl: true },
          },
          job: {
            select: { id: true, title: true, location: true, deadline: true, status: true },
          },
          reviews: {
            include: { hr: { select: { id: true, name: true } } },
            orderBy: { createdAt: 'desc' },
          },
        },
      }),
      prisma.application.count({ where }),
    ])

    return NextResponse.json({
      success: true,
      data: applications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    })
  } catch (error) {
    console.error('[APPLICATIONS GET]', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionFromRequest(req)
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })
    }
    if (session.role !== 'USER') {
      return NextResponse.json(
        { success: false, error: 'Only job seekers can apply' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const result = applicationSchema.safeParse(body)

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors[0].message },
        { status: 400 }
      )
    }

    const { jobId, coverLetter } = result.data

    // Check if job exists and is open
    const job = await prisma.job.findUnique({ where: { id: jobId } })
    if (!job) {
      return NextResponse.json({ success: false, error: 'Job not found' }, { status: 404 })
    }
    if (job.status !== 'OPEN' || new Date(job.deadline) < new Date()) {
      return NextResponse.json({ success: false, error: 'Job is no longer accepting applications' }, { status: 400 })
    }

    // Check for duplicate application
    const existing = await prisma.application.findUnique({
      where: { userId_jobId: { userId: session.id, jobId } },
    })
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'You have already applied for this job' },
        { status: 409 }
      )
    }

    // Get user's resume
    const user = await prisma.user.findUnique({
      where: { id: session.id },
      select: { resumeUrl: true },
    })

    const application = await prisma.application.create({
      data: {
        userId: session.id,
        jobId,
        coverLetter,
        resumeUrl: user?.resumeUrl || null,
        status: 'SUBMITTED',
      },
      include: {
        job: { select: { title: true, location: true } },
      },
    })

    return NextResponse.json({ success: true, data: application }, { status: 201 })
  } catch (error) {
    console.error('[APPLICATIONS POST]', error)
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
