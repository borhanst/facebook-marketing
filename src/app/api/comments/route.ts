import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import ZAI from 'z-ai-web-dev-sdk'
import { getCurrentUser } from '@/lib/session'
import { notFound, parseWith, serverError, unauthorized } from '@/lib/api'

const commentAction = z.object({
  action: z.enum(['reply', 'create_order']),
  commentId: z.string().min(1),
  replyText: z.string().max(5000).optional(),
  customerName: z.string().trim().max(200).optional(),
  customerPhone: z.string().trim().max(50).optional(),
  customerAddress: z.string().trim().max(1000).optional(),
  productId: z.string().optional().nullable(),
  quantity: z.coerce.number().int().positive().optional(),
  note: z.string().max(2000).optional(),
})

const commentUpdate = z.object({
  isAutoReplied: z.boolean().optional(),
  autoReplyText: z.string().max(5000).nullable().optional(),
  sentiment: z.string().max(50).nullable().optional(),
  isOrder: z.boolean().optional(),
})

export async function GET() {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const comments = await db.fbComment.findMany({
      where: { page: { userId: user.id } },
      include: { post: true, page: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(comments)
  } catch (error) {
    return serverError('Comments GET', error)
  }
}

async function generateAutoReply(commentText: string, authorName: string, sentiment: string, postTitle: string) {
  const zai = await ZAI.create()

  const sentimentGuidance: Record<string, string> = {
    positive: 'The customer is expressing positive interest. Be warm, appreciative, and guide them towards placing an order.',
    negative: 'The customer has a concern or complaint. Be empathetic, apologetic, and offer a solution. Do NOT be defensive.',
    neutral: 'The customer is asking a question or making an inquiry. Be helpful, informative, and provide clear answers.',
  }

  const systemPrompt = `You are an AI customer service assistant for a Bangladeshi Facebook e-commerce business. You reply to Facebook comments on behalf of the business. ${sentimentGuidance[sentiment] || sentimentGuidance.neutral} Keep replies concise (2-3 sentences max). Use friendly Benglish style. Include relevant emojis. If the comment seems like an order intent, encourage them to provide their delivery details (address and phone number).`

  const userPrompt = `Reply to this Facebook comment:

Comment Author: ${authorName}
Post: "${postTitle}"
Comment: "${commentText}"
Sentiment: ${sentiment}

Write a short, friendly auto-reply:`

  const completion = await zai.chat.completions.create({
    messages: [
      { role: 'assistant', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    thinking: { type: 'disabled' },
  })

  return completion.choices[0]?.message?.content || 'Thank you for your comment! We will get back to you soon. 🙏'
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const parsed = parseWith(commentAction, await request.json())
    if (!parsed.success) return parsed.response
    const body = parsed.data

    // Comments belong to the tenant through their page.
    const comment = await db.fbComment.findFirst({
      where: { id: body.commentId, page: { userId: user.id } },
      include: { post: true },
    })
    if (!comment) return notFound('Comment')

    if (body.action === 'reply') {
      const aiReply = body.replyText || await generateAutoReply(
        comment.content,
        comment.authorName,
        comment.sentiment || 'neutral',
        comment.post?.title || ''
      )

      const updated = await db.fbComment.update({
        where: { id: comment.id },
        data: {
          isAutoReplied: true,
          autoReplyText: aiReply,
          repliedAt: new Date(),
        },
      })

      return NextResponse.json(updated)
    }

    // create_order
    if (!body.customerName) {
      return NextResponse.json({ error: 'Customer name is required' }, { status: 400 })
    }

    let totalPrice = 0
    if (body.productId) {
      const product = await db.product.findFirst({ where: { id: body.productId, userId: user.id } })
      if (!product) return notFound('Product')
      totalPrice = product.price * (body.quantity || 1)
    }

    const order = await db.order.create({
      data: {
        userId: user.id,
        productId: body.productId ?? null,
        commentId: comment.id,
        customerName: body.customerName,
        customerPhone: body.customerPhone || '',
        customerAddress: body.customerAddress || '',
        quantity: body.quantity || 1,
        totalPrice,
        status: 'pending',
        paymentStatus: 'pending',
        paymentMethod: 'Cash on Delivery',
        note: body.note,
      },
    })

    await db.fbComment.update({
      where: { id: comment.id },
      data: { isOrder: true },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    return serverError('Comments POST', error)
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const id = new URL(request.url).searchParams.get('id')
    if (!id) return NextResponse.json({ error: 'ID is required' }, { status: 400 })

    const parsed = parseWith(commentUpdate, await request.json())
    if (!parsed.success) return parsed.response

    const comment = await db.fbComment.findFirst({
      where: { id, page: { userId: user.id } },
    })
    if (!comment) return notFound('Comment')

    const updated = await db.fbComment.update({
      where: { id: comment.id },
      data: parsed.data,
    })
    return NextResponse.json(updated)
  } catch (error) {
    return serverError('Comments PATCH', error)
  }
}
