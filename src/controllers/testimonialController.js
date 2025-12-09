import prisma from '../config/database.js'
import { awardBadge, BADGES } from '../utils/badges.js'

export const getTestimonials = async (req, res) => {
  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        },
        likes: {
          select: {
            userId: true
          }
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true
              }
            }
          },
          orderBy: { createdAt: 'asc' }
        },
        _count: {
          select: {
            likes: true,
            comments: true
          }
        }
      }
    })

    // Add liked status if user is authenticated
    const testimonialsWithLikes = testimonials.map(testimonial => ({
      ...testimonial,
      likesCount: testimonial._count.likes,
      commentsCount: testimonial._count.comments,
      isLiked: req.user ? testimonial.likes.some(like => like.userId === req.user.id) : false
    }))

    res.json({ testimonials: testimonialsWithLikes })
  } catch (error) {
    console.error('Get testimonials error:', error)
    res.status(500).json({ error: 'Failed to fetch testimonials' })
  }
}

export const createTestimonial = async (req, res) => {
  try {
    const { content, rating } = req.body

    const testimonial = await prisma.testimonial.create({
      data: {
        content,
        rating: rating || 5,
        authorId: req.user.id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    // Award badge
    await awardBadge(req.user.id, BADGES.FIRST_TESTIMONIAL)

    res.status(201).json({ message: 'Testimonial created successfully', testimonial })
  } catch (error) {
    console.error('Create testimonial error:', error)
    res.status(500).json({ error: 'Failed to create testimonial' })
  }
}

export const likeTestimonial = async (req, res) => {
  try {
    const { id } = req.params

    // Check if already liked
    const existingLike = await prisma.testimonialLike.findUnique({
      where: {
        userId_testimonialId: {
          userId: req.user.id,
          testimonialId: id
        }
      }
    })

    if (existingLike) {
      // Unlike
      await prisma.testimonialLike.delete({
        where: {
          userId_testimonialId: {
            userId: req.user.id,
            testimonialId: id
          }
        }
      })
      return res.json({ message: 'Testimonial unliked', liked: false })
    } else {
      // Like
      await prisma.testimonialLike.create({
        data: {
          userId: req.user.id,
          testimonialId: id
        }
      })
      return res.json({ message: 'Testimonial liked', liked: true })
    }
  } catch (error) {
    console.error('Like testimonial error:', error)
    res.status(500).json({ error: 'Failed to like testimonial' })
  }
}

export const commentTestimonial = async (req, res) => {
  try {
    const { id } = req.params
    const { content } = req.body

    const comment = await prisma.testimonialComment.create({
      data: {
        content,
        authorId: req.user.id,
        testimonialId: id
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.status(201).json({ message: 'Comment added successfully', comment })
  } catch (error) {
    console.error('Comment testimonial error:', error)
    res.status(500).json({ error: 'Failed to add comment' })
  }
}

export const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params

    const testimonial = await prisma.testimonial.findUnique({
      where: { id }
    })

    if (!testimonial) {
      return res.status(404).json({ error: 'Testimonial not found' })
    }

    if (testimonial.authorId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' })
    }

    await prisma.testimonial.delete({
      where: { id }
    })

    res.json({ message: 'Testimonial deleted successfully' })
  } catch (error) {
    console.error('Delete testimonial error:', error)
    res.status(500).json({ error: 'Failed to delete testimonial' })
  }
}

