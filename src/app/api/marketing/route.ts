import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import ZAI from 'z-ai-web-dev-sdk'
import { getCurrentUser } from '@/lib/session'
import { notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const marketingInput = z.object({
  generate: z.boolean().optional(),
  title: z.string().trim().min(1).max(300),
  objective: z.string().max(2000).optional(),
  targetAudience: z.string().max(500).optional(),
  budget: z.string().max(100).optional(),
  duration: z.string().max(100).optional(),
})

const marketingUpdate = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  objective: z.string().max(2000).nullable().optional(),
  content: z.string().max(50000).optional(),
  targetAudience: z.string().max(500).nullable().optional(),
  budget: z.string().max(100).nullable().optional(),
  duration: z.string().max(100).nullable().optional(),
  status: z.string().max(50).optional(),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const plans = await db.marketingPlan.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(plans)
  } catch (error) {
    return serverError('Marketing GET', error)
  }
}

async function generateMarketingPlanWithAI(title: string, objective: string, targetAudience: string, budget: string, duration: string) {
  const zai = await ZAI.create()

  const systemPrompt = `You are an expert Facebook marketing strategist for Bangladeshi e-commerce businesses. Create detailed, actionable marketing plans in Markdown format. Include specific strategies, timelines, content calendars, budget allocation, and KPIs. Be practical and consider the Bangladeshi market context. Write in clear English.`

  const userPrompt = `Create a comprehensive Facebook marketing plan:

**Plan Title**: ${title}
**Objective**: ${objective}
**Target Audience**: ${targetAudience || 'Bangladeshi online shoppers aged 18-35'}
**Budget**: ${budget || 'Not specified'}
**Duration**: ${duration || '1 Month'}

Please create a detailed plan with:
1. Executive Summary
2. Strategy Overview
3. Content Strategy (weekly breakdown)
4. Advertising Plan (budget allocation)
5. Engagement Tactics
6. Key Performance Indicators (KPIs)
7. Risk Analysis & Mitigation
8. Action Items Checklist

Use Markdown formatting with headers, bullet points, and tables where appropriate.`

  const completion = await zai.chat.completions.create({
    messages: [
      { role: 'assistant', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    thinking: { type: 'disabled' },
  })

  return completion.choices[0]?.message?.content || 'Failed to generate marketing plan.'
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(marketingInput, await request.json())
    if (!parsed.success) return parsed.response
    const body = parsed.data

    if (!body.generate) {
      return NextResponse.json({ error: 'Generate flag is required' }, { status: 400 })
    }

    const aiContent = await generateMarketingPlanWithAI(
      body.title,
      body.objective || '',
      body.targetAudience || '',
      body.budget || '',
      body.duration || '1 Month'
    )

    const plan = await db.marketingPlan.create({
      data: {
        userId: user.id,
        title: body.title,
        objective: body.objective,
        content: aiContent,
        targetAudience: body.targetAudience,
        budget: body.budget,
        duration: body.duration,
        status: 'active',
      },
    })

    return NextResponse.json(plan, { status: 201 })
  } catch (error) {
    return serverError('Marketing POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(marketingUpdate, await request.json())
    if (!parsed.success) return parsed.response

    const result = await db.marketingPlan.updateMany({
      where: { id, userId: user.id },
      data: parsed.data,
    })
    if (result.count === 0) return notFound('Marketing plan')

    const plan = await db.marketingPlan.findFirst({ where: { id, userId: user.id } })
    return NextResponse.json(plan)
  } catch (error) {
    return serverError('Marketing PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.marketingPlan.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Marketing plan')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Marketing DELETE', error)
  }
}
