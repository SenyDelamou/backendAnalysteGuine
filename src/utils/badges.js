import prisma from '../config/database.js'

// Badge definitions
export const BADGES = {
  FIRST_RESOURCE_VIEW: 'first_resource_view',
  FIRST_RESOURCE_SHARE: 'first_resource_share',
  FIRST_PROJECT: 'first_project',
  FIRST_CHALLENGE: 'first_challenge',
  FIRST_TOPIC: 'first_topic',
  FIRST_REPLY: 'first_reply',
  FIRST_TESTIMONIAL: 'first_testimonial',
  RESOURCE_VIEWER_10: 'resource_viewer_10',
  RESOURCE_VIEWER_50: 'resource_viewer_50',
  RESOURCE_SHARER_5: 'resource_sharer_5',
  RESOURCE_SHARER_10: 'resource_sharer_10',
  TOPIC_CREATOR_5: 'topic_creator_5',
  TOPIC_CREATOR_10: 'topic_creator_10',
  HELPFUL_MENTOR: 'helpful_mentor',
  EXPERT_LEVEL: 'expert_level',
}

// Award badge to user
export const awardBadge = async (userId, badgeName) => {
  try {
    // Check if badge exists
    let badge = await prisma.badge.findUnique({
      where: { name: badgeName }
    })

    // Create badge if it doesn't exist
    if (!badge) {
      badge = await prisma.badge.create({
        data: {
          name: badgeName,
          description: getBadgeDescription(badgeName),
          icon: getBadgeIcon(badgeName)
        }
      })
    }

    // Check if user already has this badge
    const existingBadge = await prisma.userBadge.findUnique({
      where: {
        userId_badgeId: {
          userId,
          badgeId: badge.id
        }
      }
    })

    if (existingBadge) {
      return null // User already has this badge
    }

    // Award badge
    const userBadge = await prisma.userBadge.create({
      data: {
        userId,
        badgeId: badge.id
      },
      include: {
        badge: true
      }
    })

    return userBadge
  } catch (error) {
    console.error('Error awarding badge:', error)
    return null
  }
}

// Get badge description
const getBadgeDescription = (badgeName) => {
  const descriptions = {
    [BADGES.FIRST_RESOURCE_VIEW]: 'A regardé votre première ressource',
    [BADGES.FIRST_RESOURCE_SHARE]: 'A partagé votre première ressource',
    [BADGES.FIRST_PROJECT]: 'A créé votre premier projet',
    [BADGES.FIRST_CHALLENGE]: 'A lancé votre premier défi',
    [BADGES.FIRST_TOPIC]: 'A créé votre premier sujet de forum',
    [BADGES.FIRST_REPLY]: 'A répondu à votre premier sujet',
    [BADGES.FIRST_TESTIMONIAL]: 'A laissé votre premier témoignage',
    [BADGES.RESOURCE_VIEWER_10]: 'A regardé 10 ressources',
    [BADGES.RESOURCE_VIEWER_50]: 'A regardé 50 ressources',
    [BADGES.RESOURCE_SHARER_5]: 'A partagé 5 ressources',
    [BADGES.RESOURCE_SHARER_10]: 'A partagé 10 ressources',
    [BADGES.TOPIC_CREATOR_5]: 'A créé 5 sujets de forum',
    [BADGES.TOPIC_CREATOR_10]: 'A créé 10 sujets de forum',
    [BADGES.HELPFUL_MENTOR]: 'Mentor utile',
    [BADGES.EXPERT_LEVEL]: 'Niveau expert atteint',
  }
  return descriptions[badgeName] || 'Badge obtenu'
}

// Get badge icon
const getBadgeIcon = (badgeName) => {
  const icons = {
    [BADGES.FIRST_RESOURCE_VIEW]: '👁️',
    [BADGES.FIRST_RESOURCE_SHARE]: '📤',
    [BADGES.FIRST_PROJECT]: '💼',
    [BADGES.FIRST_CHALLENGE]: '🏆',
    [BADGES.FIRST_TOPIC]: '💬',
    [BADGES.FIRST_REPLY]: '💭',
    [BADGES.FIRST_TESTIMONIAL]: '⭐',
    [BADGES.RESOURCE_VIEWER_10]: '📚',
    [BADGES.RESOURCE_VIEWER_50]: '📖',
    [BADGES.RESOURCE_SHARER_5]: '🎁',
    [BADGES.RESOURCE_SHARER_10]: '🎉',
    [BADGES.TOPIC_CREATOR_5]: '🗣️',
    [BADGES.TOPIC_CREATOR_10]: '📢',
    [BADGES.HELPFUL_MENTOR]: '🎓',
    [BADGES.EXPERT_LEVEL]: '🌟',
  }
  return icons[badgeName] || '🏅'
}

