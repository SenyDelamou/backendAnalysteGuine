import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seed...')

  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12

  // 1. Créer un utilisateur admin
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!@#'
  const hashedAdminPassword = await bcrypt.hash(adminPassword, saltRounds)
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@dataanalysts.gn' },
    update: {},
    create: {
      name: 'Administrateur',
      email: 'admin@dataanalysts.gn',
      password: hashedAdminPassword,
      role: 'ADMIN',
      expertiseLevel: 'Expert',
      bio: 'Administrateur de la plateforme Data Analysts Guinée',
      isEmailVerified: true
    }
  })

  console.log('✅ Admin user created:', admin.email)
  console.log('   Password:', adminPassword)

  // 2. Créer les badges
  const badges = [
    { name: 'first_resource_view', description: 'A regardé votre première ressource', icon: '👁️' },
    { name: 'first_resource_share', description: 'A partagé votre première ressource', icon: '📤' },
    { name: 'first_project', description: 'A créé votre premier projet', icon: '💼' },
    { name: 'first_challenge', description: 'A lancé votre premier défi', icon: '🏆' },
    { name: 'first_topic', description: 'A créé votre premier sujet de forum', icon: '💬' },
    { name: 'first_reply', description: 'A répondu à votre premier sujet', icon: '💭' },
    { name: 'first_testimonial', description: 'A laissé votre premier témoignage', icon: '⭐' },
    { name: 'resource_viewer_10', description: 'A regardé 10 ressources', icon: '📚' },
    { name: 'resource_viewer_50', description: 'A regardé 50 ressources', icon: '📖' },
    { name: 'resource_viewer_100', description: 'A regardé 100 ressources', icon: '📕' },
    { name: 'resource_sharer_5', description: 'A partagé 5 ressources', icon: '🎁' },
    { name: 'resource_sharer_10', description: 'A partagé 10 ressources', icon: '🎉' },
    { name: 'resource_sharer_25', description: 'A partagé 25 ressources', icon: '🏆' },
    { name: 'topic_creator_5', description: 'A créé 5 sujets de forum', icon: '🗣️' },
    { name: 'topic_creator_10', description: 'A créé 10 sujets de forum', icon: '📢' },
    { name: 'topic_creator_25', description: 'A créé 25 sujets de forum', icon: '📣' },
    { name: 'helpful_mentor', description: 'Mentor utile et apprécié', icon: '🎓' },
    { name: 'expert_level', description: 'Niveau expert atteint', icon: '🌟' },
    { name: 'community_builder', description: 'Bâtisseur de communauté', icon: '🏗️' },
    { name: 'donor', description: 'A fait un don à la communauté', icon: '❤️' }
  ]

  for (const badge of badges) {
    await prisma.badge.upsert({
      where: { name: badge.name },
      update: {},
      create: badge
    })
  }

  console.log(`✅ ${badges.length} badges created`)

  // 3. Créer quelques utilisateurs de test (seulement en développement)
  if (process.env.NODE_ENV !== 'production') {
    const testUsers = [
      {
        name: 'Mamadou Diallo',
        email: 'mamadou.diallo@example.com',
        password: await bcrypt.hash('Password123!', saltRounds),
        expertiseLevel: 'Expert',
        bio: 'Data Scientist avec 10 ans d\'expérience en Machine Learning et Big Data',
        isEmailVerified: true
      },
      {
        name: 'Aissatou Bah',
        email: 'aissatou.bah@example.com',
        password: await bcrypt.hash('Password123!', saltRounds),
        expertiseLevel: 'Avancé',
        bio: 'Data Analyst spécialisée en Business Intelligence et Visualisation',
        isEmailVerified: true
      },
      {
        name: 'Ibrahima Camara',
        email: 'ibrahima.camara@example.com',
        password: await bcrypt.hash('Password123!', saltRounds),
        expertiseLevel: 'Intermédiaire',
        bio: 'Développeur Python passionné par l\'analyse de données',
        isEmailVerified: true
      },
      {
        name: 'Fatoumata Diallo',
        email: 'fatoumata.diallo@example.com',
        password: await bcrypt.hash('Password123!', saltRounds),
        expertiseLevel: 'Débutant',
        bio: 'Étudiante en Data Science, passionnée par l\'analyse de données',
        isEmailVerified: true
      }
    ]

    for (const userData of testUsers) {
      await prisma.user.upsert({
        where: { email: userData.email },
        update: {},
        create: userData
      })
    }

    console.log(`✅ ${testUsers.length} test users created`)
  }

  // 4. Créer quelques ressources de démonstration (seulement en développement)
  if (process.env.NODE_ENV !== 'production') {
    const resources = [
      {
        title: 'Dataset: Données économiques de la Guinée',
        content: 'Dataset complet contenant les données économiques de la Guinée sur les 10 dernières années. Inclut les données sur le PIB, l\'inflation, le commerce extérieur, et plus encore.',
        excerpt: 'Données économiques complètes de la Guinée (2013-2023)',
        category: 'Dataset',
        tags: ['économie', 'guinée', 'données publiques', 'macroéconomie'],
        difficulty: 'Intermédiaire',
        language: 'Français',
        rowCount: 50000,
        columnCount: 25,
        period: '2013-2023',
        source: 'Ministère de l\'Économie et des Finances',
        authorId: admin.id
      },
      {
        title: 'Tutoriel: Introduction à Python pour Data Science',
        content: 'Tutoriel complet pour apprendre Python appliqué à la data science. Couvre les bases de Python, NumPy, Pandas, Matplotlib, et Scikit-learn.',
        excerpt: 'Apprenez Python pour l\'analyse de données de A à Z',
        category: 'Tutoriel',
        tags: ['python', 'data science', 'tutoriel', 'débutant'],
        difficulty: 'Débutant',
        language: 'Français',
        duration: '10 heures',
        prerequisites: 'Aucun prérequis, accessible à tous',
        authorId: admin.id
      },
      {
        title: 'Script Python: Analyse de séries temporelles',
        content: 'Script Python complet pour analyser des séries temporelles avec pandas et matplotlib. Inclut des exemples pratiques et des visualisations.',
        excerpt: 'Script d\'analyse de séries temporelles avec Python',
        category: 'Code',
        tags: ['python', 'pandas', 'séries temporelles', 'visualisation'],
        difficulty: 'Avancé',
        language: 'Français',
        technology: 'Python',
        repository: 'https://github.com/example/timeseries-analysis',
        authorId: admin.id
      },
      {
        title: 'Template Excel: Dashboard de suivi de projet',
        content: 'Template Excel professionnel pour créer des dashboards de suivi de projet avec graphiques et indicateurs clés.',
        excerpt: 'Template Excel pour dashboards de projet',
        category: 'Template',
        tags: ['excel', 'dashboard', 'template', 'projet'],
        difficulty: 'Intermédiaire',
        language: 'Français',
        tool: 'Microsoft Excel',
        version: '1.0',
        authorId: admin.id
      }
    ]

    for (const resourceData of resources) {
      await prisma.resource.create({
        data: resourceData
      })
    }

    console.log(`✅ ${resources.length} sample resources created`)
  }

  console.log('🎉 Database seed completed successfully!')
  console.log('\n📝 Next steps:')
  console.log('   1. Connect to the database and verify the data')
  console.log('   2. Test the API endpoints')
  console.log('   3. Start using the application')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
