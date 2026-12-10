require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { connectDB, sequelize } = require('../config/db.config');
const { User, Company, Job } = require('../models');
const passwordUtil = require('../utils/password.util');

const TARGET_JOB_COUNT = 1000;
const BATCH_SIZE = 200;

const hashPassword =
  typeof passwordUtil.hashPassword === 'function'
    ? passwordUtil.hashPassword
    : async (plainPassword) => bcrypt.hash(plainPassword, 10);

const SAMPLE_COMPANIES = [
  {
    email: 'hr@vietcloud.vn',
    full_name: 'Nguyen Hoang Nam',
    name: 'VietCloud Solutions JSC',
    industry_id: 1,
    size: '50-150',
    website: 'https://vietcloud.vn',
    address: 'District 1, Ho Chi Minh City',
    description: 'Cloud infrastructure and SaaS platform engineering for SMEs in Southeast Asia.',
    tax_code: '0316001001',
    verify_status: 'APPROVED',
  },
  {
    email: 'talent@saigonfin.vn',
    full_name: 'Le Thi Minh Anh',
    name: 'SaigonFin Digital Technology',
    industry_id: 2,
    size: '100-300',
    website: 'https://saigonfin.vn',
    address: 'Thu Duc City, Ho Chi Minh City',
    description: 'Fintech startup building payment gateways and personal finance mobile applications.',
    tax_code: '0316001002',
    verify_status: 'APPROVED',
  },
  {
    email: 'recruit@hanoidev.io',
    full_name: 'Pham Quang Huy',
    name: 'HanoiDev Studio',
    industry_id: 1,
    size: '30-80',
    website: 'https://hanoidev.io',
    address: 'Cau Giay District, Ha Noi',
    description: 'Product studio specializing in React, Node.js, and modern enterprise web portals.',
    tax_code: '0108002003',
    verify_status: 'APPROVED',
  },
  {
    email: 'jobs@danangai.vn',
    full_name: 'Tran Bao Ngoc',
    name: 'DaNang Data & AI Lab',
    industry_id: 3,
    size: '20-50',
    website: 'https://danangai.vn',
    address: 'Hai Chau District, Da Nang',
    description: 'Applied data analytics, BI dashboards, and automation solutions for retail businesses.',
    tax_code: '0402003004',
    verify_status: 'APPROVED',
  },
  {
    email: 'hr@mekongcommerce.vn',
    full_name: 'Vo Thanh Dat',
    name: 'Mekong E-Commerce Systems',
    industry_id: 4,
    size: '80-200',
    website: 'https://mekongcommerce.vn',
    address: 'District 7, Ho Chi Minh City',
    description: 'Omnichannel e-commerce platform and logistics tracking software for Vietnamese brands.',
    tax_code: '0316001005',
    verify_status: 'APPROVED',
  },
  {
    email: 'careers@nextgenedu.vn',
    full_name: 'Do Thu Trang',
    name: 'NextGen EdTech Vietnam',
    industry_id: 5,
    size: '40-100',
    website: 'https://nextgenedu.vn',
    address: 'Dong Da District, Ha Noi',
    description: 'Interactive online learning and coding assessment platform for university students.',
    tax_code: '0108002006',
    verify_status: 'APPROVED',
  },
  {
    email: 'people@bluewave.tech',
    full_name: 'Bui Gia Bao',
    name: 'BlueWave Software Engineering',
    industry_id: 1,
    size: '150-300',
    website: 'https://bluewave.tech',
    address: 'Tan Binh District, Ho Chi Minh City',
    description: 'Full-cycle software development partner focusing on scalable APIs and QA automation.',
    tax_code: '0316001007',
    verify_status: 'APPROVED',
  },
  {
    email: 'hiring@pixelcraft.vn',
    full_name: 'Hoang Khanh Linh',
    name: 'PixelCraft Digital Agency',
    industry_id: 4,
    size: '25-60',
    website: 'https://pixelcraft.vn',
    address: 'Son Tra District, Da Nang',
    description: 'UI/UX design, frontend engineering, and growth analytics for digital products.',
    tax_code: '0402003008',
    verify_status: 'APPROVED',
  },
  {
    email: 'hr@novalogistics.vn',
    full_name: 'Dang Quoc Bao',
    name: 'Nova Smart Logistics',
    industry_id: 4,
    size: '50-120',
    website: 'https://novalogistics.vn',
    address: 'Di An, Binh Duong',
    description: 'Warehouse automation and fleet management software (awaiting final Admin approval).',
    tax_code: '3702004009',
    verify_status: 'VERIFIED_BY_CONSULTANT',
  },
  {
    email: 'founder@greenbyte.vn',
    full_name: 'Truong My Duyen',
    name: 'GreenByte IoT Startup',
    industry_id: 3,
    size: '10-30',
    website: 'https://greenbyte.vn',
    address: 'Ninh Kieu District, Can Tho',
    description: 'Smart agriculture IoT dashboards and sensor monitoring (newly registered company).',
    tax_code: '1801005010',
    verify_status: 'PENDING',
  },
];

const ROLE_TEMPLATES = [
  {
    roleName: 'Frontend Developer (React)',
    skills: ['JavaScript', 'React', 'HTML/CSS', 'REST API', 'Git'],
    description:
      'Build responsive web interfaces with React, integrate RESTful backend endpoints, and collaborate closely with UI/UX designers to improve user experience.',
    requirements:
      'Solid understanding of ES6+, React hooks, responsive CSS, and Git workflow. Portfolio or course project on GitHub is a strong plus.',
    industry_id: 1,
  },
  {
    roleName: 'Backend Developer (Node.js / Express)',
    skills: ['Node.js', 'Express', 'MySQL', 'Sequelize', 'JWT'],
    description:
      'Design and implement RESTful APIs, maintain relational database schemas in MySQL, and write clean validation and authentication logic.',
    requirements:
      'Familiar with Node.js, SQL queries, relational database design (3NF), and HTTP status codes. Eager to learn backend architecture.',
    industry_id: 1,
  },
  {
    roleName: 'Full-Stack Web Developer (JS/SQL)',
    skills: ['JavaScript', 'React', 'Node.js', 'MySQL', 'Docker'],
    description:
      'Participate in end-to-end feature delivery across frontend components, backend APIs, and MySQL database migrations in an agile team.',
    requirements:
      'Completed at least 1 full-stack web application project. Comfortable debugging both browser DevTools and server logs.',
    industry_id: 1,
  },
  {
    roleName: 'QA / Manual & Automation Tester',
    skills: ['Manual Testing', 'Postman', 'SQL', 'Playwright', 'Bug Tracking'],
    description:
      'Write test cases from functional requirements, test REST APIs using Postman, log reproducible bug reports, and build basic automated regression checks.',
    requirements:
      'Detail-oriented mindset, basic SQL knowledge to verify database state, and clear written communication skills.',
    industry_id: 1,
  },
  {
    roleName: 'Data Analyst (SQL & BI)',
    skills: ['SQL', 'Python', 'Power BI', 'Excel', 'Data Visualization'],
    description:
      'Extract and clean operational datasets from relational databases, create weekly business dashboards, and present actionable insights to product teams.',
    requirements:
      'Proficient in SQL joins/aggregations and spreadsheet modeling. Familiarity with Python pandas or Power BI is preferred.',
    industry_id: 3,
  },
  {
    roleName: 'UI/UX Product Designer',
    skills: ['Figma', 'Wireframing', 'Design System', 'Usability Testing', 'HTML/CSS'],
    description:
      'Create user flows, interactive prototypes, and responsive design systems in Figma for web and mobile recruitment or e-commerce products.',
    requirements:
      'Portfolio showcasing 2+ web/app case studies. Good eye for visual hierarchy, accessibility contrast, and component consistency.',
    industry_id: 4,
  },
  {
    roleName: 'Business Analyst (IT / Digital)',
    skills: ['Requirement Analysis', 'UML', 'SQL', 'Agile/Scrum', 'Wireframing'],
    description:
      'Gather stakeholder requirements, author user stories and acceptance criteria, draw UML use case diagrams, and support UAT before releases.',
    requirements:
      'Strong analytical thinking, ability to write structured requirement specifications, and basic understanding of web/database concepts.',
    industry_id: 2,
  },
  {
    roleName: 'DevOps & Cloud Support Engineer',
    skills: ['Linux', 'Docker', 'GitHub Actions', 'Nginx', 'MySQL'],
    description:
      'Assist with containerizing web services using Docker, maintaining CI/CD pipelines, monitoring server health, and automating database backups.',
    requirements:
      'Comfortable with Linux CLI, Git branching workflows, and basic networking/HTTP fundamentals.',
    industry_id: 1,
  },
  {
    roleName: 'Mobile Developer (React Native / Flutter)',
    skills: ['React Native', 'TypeScript', 'REST API', 'Firebase', 'Git'],
    description:
      'Develop cross-platform mobile screens, integrate authentication and notification APIs, and optimize app rendering performance on Android and iOS.',
    requirements:
      'Hands-on project experience with React Native or Flutter and consuming JSON REST APIs.',
    industry_id: 2,
  },
  {
    roleName: 'Digital Marketing & Growth Executive',
    skills: ['SEO', 'Google Analytics', 'Content Marketing', 'Facebook Ads', 'Excel'],
    description:
      'Plan performance campaigns, analyze conversion funnels, optimize landing page SEO, and report weekly acquisition metrics.',
    requirements:
      'Data-driven attitude, basic familiarity with Google Analytics, and strong Vietnamese/English copywriting skills.',
    industry_id: 5,
  },
];

const LOCATIONS = [
  'Ho Chi Minh City',
  'Ha Noi',
  'Da Nang',
  'Thu Duc City, Ho Chi Minh City',
  'Binh Duong',
  'Can Tho',
];

const WORK_TYPES = ['ONSITE', 'HYBRID', 'REMOTE'];
const LEVELS = ['INTERN', 'FRESHER', 'JUNIOR'];

const REJECT_REASONS = [
  'Job description lacks concrete responsibilities and measurable skill requirements.',
  'Listed salary range is inconsistent with the requested seniority level and scope.',
  'Duplicate job posting detected under the same company within the past 7 days.',
  'Incomplete role requirements; please clarify required vs. preferred technical skills.',
];

const formatDateOnly = (date) => date.toISOString().slice(0, 10);

const getSalaryRange = (level, index) => {
  if (level === 'INTERN') {
    // Allow realistic 0-base unpaid/stipend internships for some listings
    const minOptions = [0, 2000000, 3000000, 4000000, 5000000];
    const salaryMin = minOptions[index % minOptions.length];
    const salaryMax = salaryMin === 0 ? 4000000 : salaryMin + 3000000;
    return { salary_min: salaryMin, salary_max: salaryMax };
  }
  if (level === 'FRESHER') {
    const minOptions = [8000000, 9000000, 10000000, 11000000, 12000000];
    const salaryMin = minOptions[index % minOptions.length];
    return { salary_min: salaryMin, salary_max: salaryMin + 4000000 };
  }
  const minOptions = [14000000, 16000000, 18000000, 20000000, 22000000];
  const salaryMin = minOptions[index % minOptions.length];
  return { salary_min: salaryMin, salary_max: salaryMin + 6000000 };
};

const getJobStatus = (index) => {
  // Out of 1,000 jobs: 750 APPROVED, 180 PENDING, 40 REJECTED, 30 CLOSED
  if (index < 750) return 'APPROVED';
  if (index < 930) return 'PENDING';
  if (index < 970) return 'REJECTED';
  return 'CLOSED';
};

const buildJobRecord = (index, allCompanies, approvedCompanies) => {
  const status = getJobStatus(index);
  const companyPool = status === 'APPROVED' ? approvedCompanies : allCompanies;
  const company = companyPool[index % companyPool.length];
  const template = ROLE_TEMPLATES[index % ROLE_TEMPLATES.length];
  const level = LEVELS[index % LEVELS.length];
  const workType = WORK_TYPES[Math.floor(index / 3) % WORK_TYPES.length];
  const location = LOCATIONS[Math.floor(index / 5) % LOCATIONS.length];
  const { salary_min, salary_max } = getSalaryRange(level, index);

  const levelLabel =
    level === 'INTERN' ? 'Intern' : level === 'FRESHER' ? 'Fresher' : 'Junior';
  const batchTag = `#${String(index + 1).padStart(4, '0')}`;

  const now = Date.now();
  const createdOffsetDays = index % 60;
  const createdAt = new Date(now - createdOffsetDays * 24 * 60 * 60 * 1000);

  const deadlineDate =
    status === 'CLOSED'
      ? new Date(now - ((index % 20) + 5) * 24 * 60 * 60 * 1000)
      : new Date(now + ((index % 75) + 15) * 24 * 60 * 60 * 1000);

  return {
    company_id: company.id,
    title: `${levelLabel} ${template.roleName} (${workType}) ${batchTag}`,
    description: `${company.name} is hiring a ${levelLabel} ${template.roleName} in ${location}. ${template.description}`,
    requirements: template.requirements,
    location,
    level,
    work_type: workType,
    industry_id: template.industry_id,
    salary_min,
    salary_max,
    skills: template.skills,
    status,
    reject_reason:
      status === 'REJECTED'
        ? REJECT_REASONS[index % REJECT_REASONS.length]
        : null,
    deadline: formatDateOnly(deadlineDate),
    created_at: createdAt,
    updated_at: createdAt,
  };
};

const seedJobs = async () => {
  try {
    await connectDB();

    const defaultPassword = await hashPassword('HireBridge@2026');
    const seededCompanies = [];

    for (const item of SAMPLE_COMPANIES) {
      const [user] = await User.findOrCreate({
        where: { email: item.email },
        defaults: {
          email: item.email,
          password: defaultPassword,
          full_name: item.full_name,
          role: 'EMPLOYER',
          is_active: true,
        },
      });

      const [company] = await Company.findOrCreate({
        where: { user_id: user.id },
        defaults: {
          user_id: user.id,
          name: item.name,
          industry_id: item.industry_id,
          size: item.size,
          website: item.website,
          address: item.address,
          description: item.description,
          tax_code: item.tax_code,
          verify_status: item.verify_status,
        },
      });

      seededCompanies.push(company);
    }

    const seededCompanyIds = seededCompanies.map((c) => c.id);
    const approvedCompanies = seededCompanies.filter(
      (c) => c.verify_status === 'APPROVED'
    );

    const existingJobCount = await Job.count({
      where: { company_id: { [Op.in]: seededCompanyIds } },
    });

    if (existingJobCount >= TARGET_JOB_COUNT) {
      console.log(
        `[Seeder] Already seeded ${existingJobCount} jobs across ${seededCompanies.length} sample companies. Skipping duplicate insert.`
      );
      return;
    }

    const jobsToInsert = [];
    for (let i = existingJobCount; i < TARGET_JOB_COUNT; i += 1) {
      jobsToInsert.push(buildJobRecord(i, seededCompanies, approvedCompanies));
    }

    const transaction = await sequelize.transaction();
    try {
      for (let start = 0; start < jobsToInsert.length; start += BATCH_SIZE) {
        const chunk = jobsToInsert.slice(start, start + BATCH_SIZE);
        await Job.bulkCreate(chunk, {
          transaction,
          validate: true,
        });
      }
      await transaction.commit();
    } catch (txError) {
      await transaction.rollback();
      throw txError;
    }

    const finalCount = await Job.count({
      where: { company_id: { [Op.in]: seededCompanyIds } },
    });
    console.log(
      `[Seeder] Seeded ${seededCompanies.length} employer companies and ${jobsToInsert.length} new jobs (Total sample jobs: ${finalCount}).`
    );
  } catch (error) {
    console.error('[Seeder] Failed to seed sample jobs:', error.message);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
};

seedJobs();