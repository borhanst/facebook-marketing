import { db } from '@/lib/db'
import { NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

export async function GET() {
  try {
    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
    if (!user) {
      return NextResponse.json([])
    }
    const comments = await db.fbComment.findMany({
      where: { page: { userId: user.id } },
      include: { post: true, page: true },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(comments)
  } catch (error) {
    console.error('Comments GET error:', error)
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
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
    const body = await request.json()
    const { action, commentId, replyText, customerName, customerPhone, customerAddress, productId, quantity, note } = body

    if (action === 'reply' && commentId) {
      // Auto-reply to comment
      const comment = await db.fbComment.findUnique({ where: { id: commentId }, include: { post: true } })
      if (!comment) {
        return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
      }

      const aiReply = replyText || await generateAutoReply(
        comment.content,
        comment.authorName,
        comment.sentiment || 'neutral',
        comment.post?.title || ''
      )

      const updated = await db.fbComment.update({
        where: { id: commentId },
        data: {
          isAutoReplied: true,
          autoReplyText: aiReply,
          repliedAt: new Date(),
        },
      })

      return NextResponse.json(updated)
    }

    if (action === 'create_order') {
      // Create order from comment
      if (!customerName) {
        return NextResponse.json({ error: 'Customer name is required' }, { status: 400 })
      }

      let user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })
      if (!user) {
        user = await db.user.create({ data: { email: 'admin@socialsell.com', name: 'Admin User' } })
      }

      let totalPrice = 0
      let productData = null
      if (productId) {
        productData = await db.product.findUnique({ where: { id: productId } })
        if (productData) {
          totalPrice = productData.price * (quantity || 1)
        }
      }

      const order = await db.order.create({
        data: {
          userId: user.id,
          productId,
          commentId,
          customerName,
          customerPhone: customerPhone || '',
          customerAddress: customerAddress || '',
          quantity: quantity || 1,
          totalPrice,
          status: 'pending',
          paymentStatus: 'pending',
          paymentMethod: 'Cash on Delivery',
          note,
        },
      })

      // Mark comment as order
      if (commentId) {
        await db.fbComment.update({
          where: { id: commentId },
          data: { isOrder: true },
        })
      }

      return NextResponse.json(order, { status: 201 })
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Comments POST error:', error)
    return NextResponse.json({ error: 'Failed to process comment action' }, { status: 500 })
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
    const comment = await db.fbComment.update({
      where: { id },
      data: body,
    })
    return NextResponse.json(comment)
  } catch (error) {
    console.error('Comments PATCH error:', error)
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 })
  }
}
