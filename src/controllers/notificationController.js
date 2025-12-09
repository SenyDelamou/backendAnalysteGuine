import prisma from '../config/database.js'

export const getNotifications = async (req, res) => {
  try {
    const { read, limit = 20 } = req.query

    const where = { userId: req.user.id }
    if (read !== undefined) {
      where.read = read === 'true'
    }

    const notifications = await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit)
    })

    // Count unread
    const unreadCount = await prisma.notification.count({
      where: {
        userId: req.user.id,
        read: false
      }
    })

    res.json({
      notifications,
      unreadCount
    })
  } catch (error) {
    console.error('Get notifications error:', error)
    res.status(500).json({ error: 'Failed to fetch notifications' })
  }
}

export const markAsRead = async (req, res) => {
  try {
    const { id } = req.params

    const notification = await prisma.notification.update({
      where: { id },
      data: { read: true }
    })

    res.json({ message: 'Notification marked as read', notification })
  } catch (error) {
    console.error('Mark as read error:', error)
    res.status(500).json({ error: 'Failed to mark notification as read' })
  }
}

export const markAllAsRead = async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user.id,
        read: false
      },
      data: { read: true }
    })

    res.json({ message: 'All notifications marked as read' })
  } catch (error) {
    console.error('Mark all as read error:', error)
    res.status(500).json({ error: 'Failed to mark all as read' })
  }
}

export const deleteNotification = async (req, res) => {
  try {
    const { id } = req.params

    await prisma.notification.delete({
      where: { id }
    })

    res.json({ message: 'Notification deleted' })
  } catch (error) {
    console.error('Delete notification error:', error)
    res.status(500).json({ error: 'Failed to delete notification' })
  }
}

