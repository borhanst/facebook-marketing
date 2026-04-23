import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const plans = await db.marketingPlan.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(plans)
  } catch (error) {
    console.error('Marketing GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch marketing plans' }, { status: 500 })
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
    const body = await request.json()
    const { generate, title, objective, targetAudience, budget, duration } = body

    let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
    }

    if (generate) {
      const aiContent = await generateMarketingPlanWithAI(
        title,
        objective || '',
        targetAudience || '',
        budget || '',
        duration || '1 Month'
      )

      const plan = await db.marketingPlan.create({
        data: {
          userId: user.id,
          title,
          objective,
          content: aiContent,
          targetAudience,
          budget,
          duration,
          status: 'active',
        },
      })

      return NextResponse.json(plan, { status: 201 })
    }

    return NextResponse.json({ error: 'Generate flag is required' }, { status: 400 })
  } catch (error) {
    console.error('Marketing POST error:', error)
    return NextResponse.json({ error: 'Failed to create marketing plan' }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const body = await request.json()
    const plan = await db.marketingPlan.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(plan)
  } catch (error) {
    console.error('Marketing PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update marketing plan' }, { status: 500 })
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    await db.marketingPlan.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Marketing DELETE error:', error)
    return NextResponse.json({ error: 'Failed to delete marketing plan' }, { status: 500 })
  }
}
