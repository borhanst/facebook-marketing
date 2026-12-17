import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import ZAI from 'z-ai-web-dev-sdk'
import { getCurrentUser } from '@/lib/session'
import { notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const postInput = z.object({
  generate: z.boolean().optional(),
  productId: z.string().optional().nullable(),
  pageId: z.string().optional().nullable(),
  title: z.string().trim().max(300).optional(),
  content: z.string().max(20000).optional(),
  postType: z.string().max(50).optional(),
  tone: z.string().max(50).optional(),
  targetAudience: z.string().max(500).optional(),
  keyPoints: z.string().max(2000).optional(),
  status: z.string().max(50).optional(),
})

const postUpdate = z.object({
  title: z.string().trim().min(1).max(300).optional(),
  content: z.string().max(20000).optional(),
  postType: z.string().max(50).optional(),
  status: z.string().max(50).optional(),
  pageId: z.string().nullable().optional(),
  productId: z.string().nullable().optional(),
  scheduledAt: z.coerce.date().nullable().optional(),
  publishedAt: z.coerce.date().nullable().optional(),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const posts = await db.generatedPost.findMany({
      where: { userId: user.id },
      include: { product: true, page: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(posts)
  } catch (error) {
    return serverError('Posts GET', error)
  }
}

async function generatePostWithAI(productName: string, postType: string, tone: string, targetAudience: string, keyPoints: string) {
  const zai = await ZAI.create()

  const toneMap: Record<string, string> = {
    professional: 'professional and business-like',
    casual: 'casual and friendly',
    enthusiastic: 'enthusiastic and exciting',
    urgent: 'urgent with a sense of scarcity',
    storytelling: 'storytelling with a personal touch',
  }

  const typeMap: Record<string, string> = {
    product: 'product showcase',
    promotional: 'promotional offer',
    engagement: 'engagement post to boost interaction',
    announcement: 'important announcement',
    sale: 'flash sale or discount offer',
  }

  const systemPrompt = `You are an expert Facebook marketing content creator for a Bangladeshi e-commerce business. You create engaging, high-converting Facebook posts that drive sales. Always use emojis, clear formatting, and a call to action. Write in Benglish (Bengali written in English letters) mixed with English as that's popular in Bangladesh. Keep the post concise but compelling. Include relevant hashtags at the end.`

  const userPrompt = `Create a Facebook post with the following details:
- Product: ${productName}
- Post Type: ${typeMap[postType] || 'product showcase'}
- Tone: ${toneMap[tone] || 'professional'}
- Target Audience: ${targetAudience || 'General Bangladeshi customers'}
${keyPoints ? `- Additional Key Points: ${keyPoints}` : ''}

The post should:
1. Have an attention-grabbing opening with emojis
2. Highlight key product features/benefits (use bullet points with ✅ or similar)
3. Include price or pricing info
4. Have a clear call to action (comment, inbox, call)
5. Use relevant hashtags
6. Be formatted for Facebook (short paragraphs, emojis, line breaks)`

  const completion = await zai.chat.completions.create({
    messages: [
      { role: 'assistant', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    thinking: { type: 'disabled' },
  })

  return completion.choices[0]?.message?.content || 'Failed to generate post content.'
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(postInput, await request.json())
    if (!parsed.success) return parsed.response
    const body = parsed.data

    // Referenced records must belong to the current tenant.
    if (body.productId) {
      const product = await db.product.findFirst({ where: { id: body.productId, userId: user.id } })
      if (!product) return notFound('Product')
    }
    if (body.pageId) {
      const page = await db.fbPage.findFirst({ where: { id: body.pageId, userId: user.id } })
      if (!page) return notFound('Page')
    }

    if (body.generate) {
      let productName = 'our product'
      if (body.productId) {
        const product = await db.product.findFirst({ where: { id: body.productId, userId: user.id } })
        if (product) productName = product.name
      }

      const aiContent = await generatePostWithAI(
        productName,
        body.postType || 'product',
        body.tone || 'casual',
        body.targetAudience || '',
        body.keyPoints || ''
      )

      const post = await db.generatedPost.create({
        data: {
          userId: user.id,
          pageId: body.pageId ?? null,
          productId: body.productId ?? null,
          title: body.title || `AI Generated: ${body.postType || 'product'} post`,
          content: aiContent,
          postType: body.postType || 'product',
          status: 'draft',
        },
      })

      return NextResponse.json(post, { status: 201 })
    }

    if (!body.title || !body.content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    const post = await db.generatedPost.create({
      data: {
        userId: user.id,
        pageId: body.pageId ?? null,
        productId: body.productId ?? null,
        title: body.title,
        content: body.content,
        postType: body.postType || 'product',
        status: body.status || 'draft',
      },
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    return serverError('Posts POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(postUpdate, await request.json())
    if (!parsed.success) return parsed.response
    const data = parsed.data

    if (data.pageId) {
      const page = await db.fbPage.findFirst({ where: { id: data.pageId, userId: user.id } })
      if (!page) return notFound('Page')
    }
    if (data.productId) {
      const product = await db.product.findFirst({ where: { id: data.productId, userId: user.id } })
      if (!product) return notFound('Product')
    }

    const result = await db.generatedPost.updateMany({
      where: { id, userId: user.id },
      data,
    })
    if (result.count === 0) return notFound('Post')

    const post = await db.generatedPost.findFirst({ where: { id, userId: user.id } })
    return NextResponse.json(post)
  } catch (error) {
    return serverError('Posts PATCH', error)
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const result = await db.generatedPost.deleteMany({ where: { id, userId: user.id } })
    if (result.count === 0) return notFound('Post')
    return NextResponse.json({ success: true })
  } catch (error) {
    return serverError('Posts DELETE', error)
  }
}
