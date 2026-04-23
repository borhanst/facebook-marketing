import { db } from '@/lib/db'
import { NextResponse } from 'next/server'

// Seed demo data helper
async function ensureDemoData() {
  // Check if we have any pages
  const pagesCount = await db.fbPage.count()
  if (pagesCount === 0) {
    // Create demo user
    const user = await db.user.upsert({
      where: { email: 'admin@socialsell.com' },
      update: {},
      create: { email: 'admin@socialsell.com', name: 'Admin User' },
    })

    // Create demo pages
    await db.fbPage.createMany({
      data: [
        { userId: user.id, pageId: 'demo-page-1', pageName: 'My Fashion Store', accessToken: 'demo-token-1', category: 'E-commerce', fanCount: 15200, isActive: true },
        { userId: user.id, pageId: 'demo-page-2', pageName: 'Tech Gadgets BD', accessToken: 'demo-token-2', category: 'E-commerce', fanCount: 8500, isActive: true },
      ],
    })

    // Create demo products
    const products = await db.product.createMany({
      data: [
        { userId: user.id, name: 'Premium Cotton T-Shirt', description: 'High quality cotton t-shirt available in multiple colors', price: 599, currency: 'BDT', category: 'Clothing', stockQuantity: 150 },
        { userId: user.id, name: 'Wireless Earbuds Pro', description: 'Bluetooth 5.3 wireless earbuds with noise cancellation', price: 1250, currency: 'BDT', category: 'Electronics', stockQuantity: 75 },
        { userId: user.id, name: 'Organic Face Wash', description: 'Natural ingredients face wash for all skin types', price: 350, currency: 'BDT', category: 'Beauty', stockQuantity: 200 },
        { userId: user.id, name: 'Leather Wallet', description: 'Genuine leather wallet with RFID protection', price: 899, currency: 'BDT', category: 'Accessories', stockQuantity: 50 },
        { userId: user.id, name: 'Smart Watch X1', description: 'Fitness tracking smart watch with heart rate monitor', price: 2499, currency: 'BDT', category: 'Electronics', stockQuantity: 30 },
      ],
    })

    // Create demo posts
    const dbPages = await db.fbPage.findMany({ where: { userId: user.id } })
    const dbProducts = await db.product.findMany({ where: { userId: user.id } })

    await db.generatedPost.createMany({
      data: [
        {
          userId: user.id,
          pageId: dbPages[0]?.id,
          productId: dbProducts[0]?.id,
          title: 'New Arrival: Premium Cotton T-Shirts! 🎽',
          content: '🔥 **JUST ARRIVED!** Premium Cotton T-Shirts\n\n✅ 100% Premium Cotton\n✅ Multiple Colors Available\n✅ Comfortable & Durable\n✅ Perfect for Daily Wear\n\n💰 Price: Only 599 BDT!\n\n📦 Order Now via Comment or Inbox!\n\n📱 Call/WhatsApp: 017XXXXXXXX',
          postType: 'product',
          status: 'published',
          likesCount: 245,
          commentsCount: 38,
          sharesCount: 12,
          publishedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          userId: user.id,
          pageId: dbPages[0]?.id,
          productId: dbProducts[1]?.id,
          title: 'Special Offer: Wireless Earbuds Pro 🔊',
          content: '🎉 **MEGA SALE** - Wireless Earbuds Pro\n\n🎵 Bluetooth 5.3\n🎵 Active Noise Cancellation\n🎵 24hr Battery Life\n🎵 IPX5 Water Resistant\n\n❌ Old Price: 1800 BDT\n✅ **Sale Price: 1250 BDT!**\n\nLimited Stock! Grab Yours Now!',
          postType: 'promotional',
          status: 'published',
          likesCount: 412,
          commentsCount: 67,
          sharesCount: 28,
          publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
        },
      ],
    })

    // Create demo comments
    const dbPosts = await db.generatedPost.findMany({ where: { userId: user.id } })
    const commentsData = [
      { postId: dbPosts[0]?.id, pageId: dbPages[0]?.id, commentId: 'c1', authorName: 'Rahim Ahmed', authorId: 'u1', content: 'I want to order 2 pieces, white color', isAutoReplied: true, autoReplyText: 'Thank you for your interest! Please provide your delivery address and phone number. We will confirm your order shortly. 🛍️', sentiment: 'positive', isOrder: true },
      { postId: dbPosts[0]?.id, pageId: dbPages[0]?.id, commentId: 'c2', authorName: 'Fatima Begum', authorId: 'u2', content: 'Price ki thik ache? Original cotton na?', isAutoReplied: false, sentiment: 'neutral', isOrder: false },
      { postId: dbPosts[0]?.id, pageId: dbPages[0]?.id, commentId: 'c3', authorName: 'Karim Hossain', authorId: 'u3', content: 'Black color ace ki? Size M', isAutoReplied: true, autoReplyText: 'Yes, Black color and Size M are both available! Would you like to place an order?', sentiment: 'positive', isOrder: true },
      { postId: dbPosts[1]?.id, pageId: dbPages[0]?.id, commentId: 'c4', authorName: 'Nusrat Jahan', authorId: 'u4', content: 'Eta ki original? Warranty ace?', isAutoReplied: false, sentiment: 'neutral', isOrder: false },
      { postId: dbPosts[1]?.id, pageId: dbPages[0]?.id, commentId: 'c5', authorName: 'Tanvir Islam', authorId: 'u5', content: 'I need 3 pieces, send me total price', isAutoReplied: true, autoReplyText: '3 pieces = 1250 × 3 = 3750 BDT. Please share your delivery details! 🚀', sentiment: 'positive', isOrder: true },
      { postId: dbPosts[1]?.id, pageId: dbPages[0]?.id, commentId: 'c6', authorName: 'Sadia Rahman', authorId: 'u6', content: 'Delivery koto din e hobe?', isAutoReplied: true, autoReplyText: 'Delivery takes 2-3 days inside Dhaka and 3-5 days outside Dhaka. We use Steadfast Courier. 📦', sentiment: 'neutral', isOrder: false },
      { postId: dbPosts[0]?.id, pageId: dbPages[0]?.id, commentId: 'c7', authorName: 'Shuvo Das', authorId: 'u7', content: 'Quality onek valo! Ami abar order korbo', isAutoReplied: true, autoReplyText: 'Thank you so much for your kind words! We look forward to your next order! 💚', sentiment: 'positive', isOrder: false },
      { postId: dbPosts[1]?.id, pageId: dbPages[0]?.id, commentId: 'c8', authorName: 'Mim Akter', authorId: 'u8', content: 'Price onekom beshi, discount den', isAutoReplied: false, sentiment: 'negative', isOrder: false },
    ]
    await db.fbComment.createMany({ data: commentsData })

    // Create demo orders
    const dbComments = await db.fbComment.findMany({ where: { page: { userId: user.id } } })
    const ordersData = [
      { userId: user.id, productId: dbProducts[0]?.id, commentId: dbComments[0]?.id, customerName: 'Rahim Ahmed', customerPhone: '01712345678', customerAddress: 'House 12, Road 5, Dhanmondi, Dhaka', quantity: 2, totalPrice: 1198, status: 'delivered', paymentStatus: 'confirmed', paymentMethod: 'bKash' },
      { userId: user.id, productId: dbProducts[0]?.id, commentId: dbComments[2]?.id, customerName: 'Karim Hossain', customerPhone: '01898765432', customerAddress: 'Flat 3B, Building 7, Gulshan, Dhaka', quantity: 1, totalPrice: 599, status: 'shipped', paymentStatus: 'paid', paymentMethod: 'Nagad' },
      { userId: user.id, productId: dbProducts[1]?.id, commentId: dbComments[4]?.id, customerName: 'Tanvir Islam', customerPhone: '01611223344', customerAddress: 'Village Char, PO Bagerhat, Khulna', quantity: 3, totalPrice: 3750, status: 'processing', paymentStatus: 'pending', paymentMethod: 'Cash on Delivery' },
      { userId: user.id, productId: dbProducts[2]?.id, commentId: null, customerName: 'Nadia Alam', customerPhone: '01955667788', customerAddress: 'Road 8, Block C, Mirpur, Dhaka', quantity: 1, totalPrice: 350, status: 'pending', paymentStatus: 'pending', paymentMethod: 'Cash on Delivery' },
      { userId: user.id, productId: dbProducts[4]?.id, commentId: null, customerName: 'Sakib Hasan', customerPhone: '01566778899', customerAddress: 'House 45, Sector 7, Uttara, Dhaka', quantity: 1, totalPrice: 2499, status: 'confirmed', paymentStatus: 'paid', paymentMethod: 'bKash' },
    ]
    await db.order.createMany({ data: ordersData })

    // Create demo revenues
    const dbOrders = await db.order.findMany({ where: { userId: user.id } })
    await db.revenue.createMany({
      data: [
        { userId: user.id, orderId: dbOrders[0]?.id, amount: 1198, source: 'bKash', method: 'bKash Payment', note: 'Payment for T-shirt order', confirmedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) },
        { userId: user.id, orderId: dbOrders[1]?.id, amount: 599, source: 'Nagad', method: 'Nagad Payment', note: 'Payment received via Nagad', confirmedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) },
        { userId: user.id, orderId: dbOrders[4]?.id, amount: 2499, source: 'bKash', method: 'bKash Payment', note: 'Smart Watch payment', confirmedAt: new Date() },
      ],
    })

    // Create demo marketing plan
    await db.marketingPlan.create({
      data: {
        userId: user.id,
        title: 'Winter Collection Launch Campaign',
        objective: 'Launch winter collection and achieve 500 orders in the first month',
        content: `# Winter Collection Launch Campaign 🧥

## Overview
A comprehensive 4-week marketing campaign to launch our winter collection on Facebook.

## Week 1: Awareness (Days 1-7)
- **Post frequency**: 2 posts per day
- **Content mix**: 70% product showcases, 30% lifestyle content
- **Key activities**:
  - Behind-the-scenes production videos
  - Teaser posts with countdown
  - Share customer reviews from last collection

## Week 2: Engagement (Days 8-14)
- **Post frequency**: 3 posts per day
- **Content mix**: 50% product, 30% polls/quizzes, 20% user-generated
- **Key activities**:
  - Facebook Live session: "Winter Fashion Guide"
  - Comment-to-win giveaway
  - Share & tag contest

## Week 3: Conversion (Days 15-21)
- **Post frequency**: 2 posts per day
- **Content mix**: 80% promotional, 20% testimonials
- **Key activities**:
  - Flash sale announcements
  - Limited time bundle offers
  - Free shipping promotion

## Week 4: Retention (Days 22-28)
- **Post frequency**: 1-2 posts per day
- **Content mix**: 40% testimonials, 40% new arrivals, 20% care tips
- **Key activities**:
  - Customer photo contest
  - Thank you posts with order highlights
  - Early access for returning customers

## Budget Allocation
| Channel | Budget |
|---------|--------|
| Facebook Boost | 3,000 BDT |
| Content Creation | 1,000 BDT |
| Giveaways | 1,000 BDT |
| **Total** | **5,000 BDT** |

## KPIs
- Target: 500 orders
- Target Revenue: 150,000 BDT
- Engagement Rate: >5%
- Reach: 50,000+ people`,
        targetAudience: 'Men and women aged 18-35 in Bangladesh',
        budget: '5000 BDT',
        duration: '4 Weeks',
        status: 'active',
      },
    })
  }
}

export async function GET() {
  try {
    await ensureDemoData()

    const user = await db.user.findFirst({ where: { email: 'admin@socialsell.com' } })

    const [
      totalProducts,
      activePages,
      commentsCount,
      ordersToday,
      revenueToday,
      totalOrders,
      totalRevenue,
    ] = await Promise.all([
      db.product.count({ where: { userId: user?.id, isActive: true } }),
      db.fbPage.count({ where: { userId: user?.id, isActive: true } }),
      db.fbComment.count({ where: { page: { userId: user?.id } } }),
      db.order.count({
        where: {
          userId: user?.id,
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      db.revenue.aggregate({
        where: {
          userId: user?.id,
          confirmedAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
        _sum: { amount: true },
      }),
      db.order.count({ where: { userId: user?.id } }),
      db.revenue.aggregate({
        where: { userId: user?.id },
        _sum: { amount: true },
      }),
    ])

    const recentOrders = await db.order.findMany({
      where: { userId: user?.id },
      include: { product: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const recentComments = await db.fbComment.findMany({
      where: { page: { userId: user?.id } },
      include: { post: true },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const recentPosts = await db.generatedPost.findMany({
      where: { userId: user?.id },
      orderBy: { createdAt: 'desc' },
      take: 5,
    })

    const activities = [
      ...recentOrders.map(o => ({
        type: 'order',
        title: `New order from ${o.customerName}`,
        description: `${o.product?.name || 'Product'} - ৳${o.totalPrice}`,
        time: o.createdAt,
      })),
      ...recentComments.map(c => ({
        type: 'comment',
        title: `Comment from ${c.authorName}`,
        description: c.content.substring(0, 50) + (c.content.length > 50 ? '...' : ''),
        time: c.createdAt,
      })),
      ...recentPosts.map(p => ({
        type: 'post',
        title: `Post: ${p.title}`,
        description: p.status === 'published' ? 'Published successfully' : `Status: ${p.status}`,
        time: p.createdAt,
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10)

    return NextResponse.json({
      stats: {
        totalProducts,
        activePages,
        totalComments: commentsCount,
        ordersToday,
        revenueToday: revenueToday._sum.amount || 0,
        totalOrders,
        totalRevenue: totalRevenue._sum.amount || 0,
      },
      recentOrders,
      recentComments,
      recentPosts,
      activities,
    })
  } catch (error) {
    console.error('Dashboard API error:', error)
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 })
  }
}
