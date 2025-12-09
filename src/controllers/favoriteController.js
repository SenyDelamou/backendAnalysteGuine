import prisma from '../config/database.js'

export const getFavorites = async (req, res) => {
  try {
    const { type } = req.query

    const where = { userId: req.user.id }
    if (type) {
      where.type = type
    }

    const favorites = await prisma.favorite.findMany({
      where,
      orderBy: { createdAt: 'desc' }
    })

    // Fetch related items based on type
    const favoritesWithItems = await Promise.all(
      favorites.map(async (favorite) => {
        let item = null

        if (favorite.type === 'resource') {
          item = await prisma.resource.findUnique({
            where: { id: favorite.itemId },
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
        } else if (favorite.type === 'project') {
          item = await prisma.project.findUnique({
            where: { id: favorite.itemId },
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
        } else if (favorite.type === 'challenge') {
          item = await prisma.challenge.findUnique({
            where: { id: favorite.itemId },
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
        }

        return {
          ...favorite,
          item
        }
      })
    )

    res.json({ favorites: favoritesWithItems })
  } catch (error) {
    console.error('Get favorites error:', error)
    res.status(500).json({ error: 'Failed to fetch favorites' })
  }
}

export const addFavorite = async (req, res) => {
  try {
    const { type, itemId } = req.body

    // Check if already favorited
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_type_itemId: {
          userId: req.user.id,
          type,
          itemId
        }
      }
    })

    if (existing) {
      return res.status(400).json({ error: 'Already favorited' })
    }

    const favorite = await prisma.favorite.create({
      data: {
        userId: req.user.id,
        type,
        itemId
      }
    })

    res.status(201).json({ message: 'Added to favorites', favorite })
  } catch (error) {
    console.error('Add favorite error:', error)
    res.status(500).json({ error: 'Failed to add favorite' })
  }
}

export const removeFavorite = async (req, res) => {
  try {
    const { type, itemId } = req.params

    await prisma.favorite.delete({
      where: {
        userId_type_itemId: {
          userId: req.user.id,
          type,
          itemId
        }
      }
    })

    res.json({ message: 'Removed from favorites' })
  } catch (error) {
    console.error('Remove favorite error:', error)
    res.status(500).json({ error: 'Failed to remove favorite' })
  }
}

