import prisma from '../config/database.js'

// Get challenge participants
export const getChallengeParticipants = async (req, res) => {
  try {
    const { challengeId } = req.params

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId }
    })

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' })
    }

    // Get participants from ChallengeParticipant table
    const participants = await prisma.challengeParticipant.findMany({
      where: { challengeId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true,
            expertiseLevel: true
          }
        }
      },
      orderBy: { joinedAt: 'asc' }
    })

    res.json({
      challenge: {
        ...challenge,
        participantsCount: participants.length
      },
      participants
    })
  } catch (error) {
    console.error('Get challenge participants error:', error)
    res.status(500).json({ error: 'Failed to fetch challenge participants' })
  }
}

// Join challenge
export const joinChallenge = async (req, res) => {
  try {
    const { challengeId } = req.params
    const userId = req.user.id

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId }
    })

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' })
    }

    // Check if challenge is open
    if (challenge.status !== 'OPEN' && challenge.status !== 'IN_PROGRESS') {
      return res.status(400).json({ error: 'Challenge is not accepting new participants' })
    }

    // Check if user is already a participant
    const existingParticipant = await prisma.challengeParticipant.findUnique({
      where: {
        challengeId_userId: {
          challengeId,
          userId
        }
      }
    })

    if (existingParticipant) {
      return res.status(400).json({ error: 'You are already a participant in this challenge' })
    }

    // Add user as participant
    const participant = await prisma.challengeParticipant.create({
      data: {
        challengeId,
        userId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatar: true
          }
        }
      }
    })

    res.status(201).json({
      message: 'Successfully joined challenge',
      participant
    })
  } catch (error) {
    console.error('Join challenge error:', error)
    res.status(500).json({ error: 'Failed to join challenge' })
  }
}

// Leave challenge
export const leaveChallenge = async (req, res) => {
  try {
    const { challengeId } = req.params
    const userId = req.user.id

    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId }
    })

    if (!challenge) {
      return res.status(404).json({ error: 'Challenge not found' })
    }

    // Remove user from challenge
    await prisma.challengeParticipant.delete({
      where: {
        challengeId_userId: {
          challengeId,
          userId
        }
      }
    })

    res.json({ message: 'Successfully left challenge' })
  } catch (error) {
    console.error('Leave challenge error:', error)
    res.status(500).json({ error: 'Failed to leave challenge' })
  }
}

