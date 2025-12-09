import prisma from '../config/database.js'

// Get dashboard statistics for a user
export const getUserDashboardStats = async (req, res) => {
  try {
    const { userId } = req.user

    const [
      resourcesCount,
      projectsCount,
      challengesCount,
      topicsCount,
      favoritesCount,
      badgesCount,
      notificationsCount
    ] = await Promise.all([
      prisma.resource.count({ where: { authorId: userId } }),
      prisma.project.count({ where: { authorId: userId } }),
      prisma.challenge.count({ where: { authorId: userId } }),
      prisma.topic.count({ where: { authorId: userId } }),
      prisma.favorite.count({ where: { userId } }),
      prisma.userBadge.count({ where: { userId } }),
      prisma.notification.count({ where: { userId, read: false } })
    ])

    // Get recent activity
    const recentResources = await prisma.resource.findMany({
      where: { authorId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
        views: true,
        likes: true
      }
    })

    const recentProjects = await prisma.project.findMany({
      where: { authorId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true
      }
    })

    res.json({
      stats: {
        resources: resourcesCount,
        projects: projectsCount,
        challenges: challengesCount,
        topics: topicsCount,
        favorites: favoritesCount,
        badges: badgesCount,
        unreadNotifications: notificationsCount
      },
      recentActivity: {
        resources: recentResources,
        projects: recentProjects
      }
    })
  } catch (error) {
    console.error('Error getting user dashboard stats:', error)
    res.status(500).json({ error: 'Failed to get dashboard statistics' })
  }
}

// Get admin dashboard statistics
export const getAdminDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProjects,
      totalChallenges,
      totalResources,
      totalTopics,
      totalDonations,
      totalDonationsAmount,
      thisMonthDonations,
      thisMonthDonationsAmount
    ] = await Promise.all([
      prisma.user.count(),
      prisma.project.count(),
      prisma.challenge.count(),
      prisma.resource.count(),
      prisma.topic.count(),
      prisma.donation.count(),
      prisma.donation.aggregate({
        _sum: { amount: true }
      }),
      prisma.donation.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      }),
      prisma.donation.aggregate({
        _sum: { amount: true },
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      })
    ])

    // Get recent users
    const recentUsers = await prisma.user.findMany({
      take: 10,
      orderBy: { joinedAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        joinedAt: true,
        avatar: true
      }
    })

    res.json({
      stats: {
        totalUsers,
        totalProjects,
        totalChallenges,
        totalResources,
        totalTopics,
        totalDonations,
        totalDonationsAmount: totalDonationsAmount._sum.amount || 0,
        thisMonthDonations,
        thisMonthDonationsAmount: thisMonthDonationsAmount._sum.amount || 0
      },
      recentUsers
    })
  } catch (error) {
    console.error('Error getting admin dashboard stats:', error)
    res.status(500).json({ error: 'Failed to get admin statistics' })
  }
}

// Get home page statistics
export const getHomeStats = async (req, res) => {
  try {
    const [
      totalUsers,
      activeProjects,
      totalResources,
      totalChallenges
    ] = await Promise.all([
      prisma.user.count(),
      prisma.project.count({
        where: {
          status: {
            in: ['RECRUITMENT', 'IN_PROGRESS']
          }
        }
      }),
      prisma.resource.count(),
      prisma.challenge.count({
        where: {
          status: {
            in: ['OPEN', 'IN_PROGRESS']
          }
        }
      })
    ])

    res.json({
      totalUsers,
      activeProjects,
      totalResources,
      totalChallenges
    })
  } catch (error) {
    console.error('Error getting home stats:', error)
    res.status(500).json({ error: 'Failed to get home statistics' })
  }
}

