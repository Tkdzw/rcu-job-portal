import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Create users
  const adminPassword = await bcrypt.hash('Demo@123', 12)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@demo.com',
      password: adminPassword,
      role: 'ADMIN',
      phone: '+263 77 000 0001',
    },
  })

  const hr = await prisma.user.upsert({
    where: { email: 'hr@demo.com' },
    update: {},
    create: {
      name: 'HR Manager',
      email: 'hr@demo.com',
      password: adminPassword,
      role: 'HR',
      phone: '+263 77 000 0002',
    },
  })

  const user = await prisma.user.upsert({
    where: { email: 'user@demo.com' },
    update: {},
    create: {
      name: 'Job Seeker Demo',
      email: 'user@demo.com',
      password: adminPassword,
      role: 'USER',
      phone: '+263 77 000 0003',
    },
  })

  console.log('✅ Users created')

  // Create jobs
  const jobs = [
    {
      title: 'Senior Software Developer',
      description: `We are looking for a Senior Software Developer to join our dynamic team at RCU. You will be responsible for designing, developing, and maintaining high-quality software solutions that drive our business forward.

The successful candidate will work closely with product managers, designers, and other engineers to deliver exceptional user experiences. You will mentor junior developers and contribute to technical decision-making.`,
      requirements: `- 5+ years of software development experience
- Proficiency in TypeScript, React, and Node.js
- Experience with relational databases (MySQL, PostgreSQL)
- Familiarity with Docker and cloud platforms (AWS/GCP)
- Strong problem-solving skills and attention to detail
- Excellent communication skills
- BSc in Computer Science or equivalent`,
      location: 'Harare, Zimbabwe',
      salaryRange: 'USD 2,000 - 3,500/month',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: hr.id,
    },
    {
      title: 'Data Analyst',
      description: `RCU is seeking a talented Data Analyst to help us make data-driven decisions. You will analyze large datasets, identify trends, and present findings to stakeholders to support strategic planning.

You will collaborate with various departments to understand their data needs and deliver actionable insights through reports and dashboards.`,
      requirements: `- 3+ years of data analysis experience
- Proficiency in SQL and Python
- Experience with visualization tools (Tableau, Power BI)
- Strong analytical and statistical skills
- Knowledge of data warehousing concepts
- Excellent presentation skills`,
      location: 'Harare, Zimbabwe',
      salaryRange: 'USD 1,500 - 2,200/month',
      deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: hr.id,
    },
    {
      title: 'HR Coordinator',
      description: `We are looking for an experienced HR Coordinator to support our human resources department. You will handle recruitment, onboarding, employee relations, and HR administration.

The ideal candidate will be passionate about people and able to build strong relationships across all levels of the organization.`,
      requirements: `- 2+ years of HR experience
- Knowledge of Zimbabwe labour laws
- Strong interpersonal and communication skills
- Proficiency in MS Office Suite
- Diploma or Degree in HR Management
- Experience with HRIS systems is an advantage`,
      location: 'Harare, Zimbabwe',
      salaryRange: 'USD 800 - 1,200/month',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: hr.id,
    },
    {
      title: 'Finance Officer',
      description: `RCU is seeking a Finance Officer to manage financial reporting, budgeting, and accounting operations. You will ensure compliance with financial regulations and contribute to financial planning.`,
      requirements: `- CPA/ACCA qualification or in progress
- 3+ years accounting experience
- Proficiency in Pastel or Sage accounting software
- Strong analytical skills
- Knowledge of Zimbabwe tax regulations
- Degree in Accounting or Finance`,
      location: 'Bulawayo, Zimbabwe',
      salaryRange: 'USD 1,200 - 1,800/month',
      deadline: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: admin.id,
    },
    {
      title: 'Marketing Specialist',
      description: `Join our marketing team to develop and execute marketing campaigns that grow our brand and drive customer acquisition. You will manage social media, content creation, and digital marketing initiatives.`,
      requirements: `- 2+ years digital marketing experience
- Strong knowledge of social media platforms
- Experience with Google Ads and Meta advertising
- Content creation and copywriting skills
- Analytics skills (Google Analytics)
- Degree in Marketing or Communications`,
      location: 'Harare, Zimbabwe',
      salaryRange: 'USD 900 - 1,400/month',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: hr.id,
    },
    {
      title: 'Network Engineer',
      description: `We need a skilled Network Engineer to design, implement, and maintain our IT infrastructure. You will ensure network reliability, security, and performance across all our locations.`,
      requirements: `- CCNA/CCNP certification required
- 4+ years network engineering experience
- Experience with firewalls, VPNs, and SD-WAN
- Knowledge of network security best practices
- Cisco, Juniper, or Fortinet experience
- BSc in IT, Computer Science, or related field`,
      location: 'Harare, Zimbabwe',
      salaryRange: 'USD 1,800 - 2,800/month',
      deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      status: 'OPEN' as const,
      postedById: admin.id,
    },
  ]

  for (const jobData of jobs) {
    await prisma.job.create({ data: jobData })
  }

  console.log('✅ Jobs created')

  // Create a sample application
  const firstJob = await prisma.job.findFirst({ where: { status: 'OPEN' } })
  if (firstJob) {
    const application = await prisma.application.upsert({
      where: { userId_jobId: { userId: user.id, jobId: firstJob.id } },
      update: {},
      create: {
        userId: user.id,
        jobId: firstJob.id,
        coverLetter: `Dear Hiring Manager,

I am excited to apply for the ${firstJob.title} position at RCU. With my background in software development and passion for creating innovative solutions, I believe I would be a valuable addition to your team.

Throughout my career, I have developed strong skills in full-stack development, working with modern technologies and frameworks. I am particularly drawn to this opportunity because of RCU's reputation for excellence and innovation.

I look forward to the opportunity to discuss how my skills and experience align with your needs.

Sincerely,
Job Seeker Demo`,
        status: 'UNDER_REVIEW',
      },
    })

    // Add a review note
    await prisma.review.create({
      data: {
        applicationId: application.id,
        hrId: hr.id,
        notes: 'Strong candidate. Good technical background. Schedule for interview.',
      },
    })
  }

  console.log('✅ Sample application created')
  console.log('')
  console.log('🎉 Database seeded successfully!')
  console.log('')
  console.log('Demo accounts:')
  console.log('  👤 User:  user@demo.com  / Demo@123')
  console.log('  👔 HR:    hr@demo.com    / Demo@123')
  console.log('  🔧 Admin: admin@demo.com / Demo@123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
