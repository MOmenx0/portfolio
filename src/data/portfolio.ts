import type { PortfolioContent } from './types';

/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  ALL SITE CONTENT LIVES IN THIS FILE.
 *
 *  Edit text here and the whole site updates. Nothing else needs to change.
 *  - Facts come from the CV (Ahmed-Momen-CV-Full-Stack-NET-Developer) and
 *    from details Ahmed gave directly. Nothing here is invented.
 *  - Lines marked `REVIEW` are wording drafted from the CV for you to check.
 *  - Keep `impact` for verified outcomes only. Leave it as [] otherwise.
 *  - To add a project, copy one object in `projects`, give it a new `id`,
 *    and fill in the fields. See README.md → "Adding a new project".
 * ─────────────────────────────────────────────────────────────────────────────
 */

const SAUDI_ROLE = 'Frontend Team Lead & Project Manager · Full-Stack Developer';
const LOGICTECA = 'Logicteca Solutions';

export const content: PortfolioContent = {
  profile: {
    name: 'Ahmed Momen',
    role: 'Full-Stack Software Engineer · .NET & Angular',
    location: 'Cairo, Egypt',
    availability: 'Open to remote work & relocation — Saudi Arabia, Gulf',
    headline: ['ENGINEERING SYSTEMS.', 'BUILDING WHAT’S NEXT.'],
    supporting:
      'Full-Stack Software Engineer specializing in scalable enterprise applications, intelligent platforms, and high-performance digital ecosystems.',
    summary:
      '5 years building end-to-end platforms with C#, .NET 8–10, ASP.NET Core and Angular 16–20 — from database schema to the last pixel of the UI. I have delivered production platforms for Saudi government entities, an AI-powered exam marking platform, FinTech and healthcare systems, and multi-tenant SaaS.',
    email: 'ahmedmomeniti@gmail.com',
    linkedin: 'https://www.linkedin.com/in/ahmed-momen-42722025b',
    github: 'https://github.com/MOmenx0',
    siteUrl: 'https://momenx0.github.io/portfolio/',
  },

  domains: [
    { title: 'Enterprise Software Engineering', detail: 'Production platforms for government, education, FinTech and healthcare.' },
    { title: 'Backend Architecture', detail: 'Clean Architecture, DDD, CQRS with MediatR, Vertical Slice Architecture.' },
    { title: 'Full-Stack Development', detail: '.NET 10 Web APIs to Angular 20 interfaces, owned end to end.' },
    { title: 'Distributed Systems', detail: 'Event-driven publish/subscribe with RabbitMQ, multi-tenant services.' },
    { title: 'API Design & Integration', detail: 'REST APIs plus Zoom, Google Meet, Stripe, Checkout.com, Keycloak.' },
    { title: 'AI-Powered Applications', detail: 'AI exam marking, AI face recognition and ID card verification.' },
    { title: 'Database Architecture', detail: 'SQL Server and PostgreSQL with EF Core, LINQ and Fluent API.' },
    { title: 'Scalable Digital Platforms', detail: 'Multi-tenancy, role-based authorization, headless CMS delivery.' },
  ],

  projects: [
    {
      id: 'ai-marker',
      name: 'AI Marker',
      category: 'AI-Powered Exam Marking',
      context: 'Saudi Arabia · Education clients including a university and a language institute',
      role: SAUDI_ROLE,
      accent: '#7CFFB2',
      summary:
        'An AI-powered exam marking platform — the first platform of its kind in Saudi Arabia. Institutions manage exams, rubrics and results, and papers are scored through an AI marking API.',
      // REVIEW
      problem:
        'Marking large volumes of exam papers by hand is slow and hard to keep consistent across markers and test formats.',
      contribution: [
        'Built the APIs and UI for managing exams, rubrics and results.',
        'Integrated the AI marking API into the exam workflow.',
        'Configured marking rubrics and exam structures for Cambridge, IELTS, TOEFL and IGCSE, plus non-English language assessments.',
      ],
      challenges: [
        'Modelling very different exam formats and rubrics in one flexible structure.',
        'Connecting an external AI scoring service to a reliable results pipeline.',
      ],
      stack: ['.NET', 'ASP.NET Core Web API', 'Angular', 'TypeScript', 'AI Marking API'],
      architecture: [
        { label: 'Experience', items: ['Exam management', 'Rubric builder', 'Results'] },
        { label: 'Application', items: ['.NET Web API', 'Marking workflow'] },
        { label: 'Intelligence', items: ['AI Marking API'] },
        { label: 'Data', items: ['Exams', 'Rubrics', 'Scores'] },
      ],
      impact: [
        'First platform of its kind in Saudi Arabia',
        '1,200 exam papers scored by AI',
        'Built for up to 3,000 students',
      ],
      images: [],
      links: [],
    },
    {
      id: 'industry-hackathon',
      name: 'Saudi Industry Hackathon Platform',
      category: 'Government Digital Platform',
      context: 'Ministry of Industry, Saudi Arabia · delivered through ' + LOGICTECA,
      role: SAUDI_ROLE,
      accent: '#5EA8FF',
      summary:
        'The full hackathon platform: a Participant Portal, an Admin Control Center and Mentor views, with attendance, virtual meetings and OTP sign-in.',
      // REVIEW
      problem:
        'Running a national hackathon needs one place for participants, mentors and coordinators to register, meet, track attendance and manage the event.',
      contribution: [
        'Delivered the Angular 20 front end and .NET 10 back end of the full platform.',
        'Built the Participant Portal, Admin Control Center and Mentor views from database to UI.',
        'Designed the Attendance Management REST API and its real-time UI for coordinators.',
        'Integrated Zoom and Google Meet scheduling and OTP-based authentication across the stack.',
      ],
      challenges: [
        'Three personas with different permissions sharing one platform.',
        'Replacing static enums with a dynamic, admin-configurable Lookup Management system.',
      ],
      stack: ['Angular 20', '.NET 10', 'ASP.NET Core Web API', 'Vertical Slice Architecture', 'SQL Server', 'Zoom API', 'Google Meet API'],
      architecture: [
        { label: 'Personas', items: ['Participant Portal', 'Admin Control Center', 'Mentor'] },
        { label: 'Features', items: ['Attendance API', 'Scheduling', 'OTP Auth', 'Lookups'] },
        { label: 'Integrations', items: ['Zoom', 'Google Meet'] },
        { label: 'Data', items: ['SQL Server'] },
      ],
      impact: ['Platform delivered for around 1,000 users'],
      images: [],
      links: [],
    },
    {
      id: 'ncap-inkab',
      name: 'Saudi NCAP Platform (Inkab)',
      category: 'Government Digital Platform',
      context: 'Ministry of Energy / NCAP Authority, Saudi Arabia · delivered through ' + LOGICTECA,
      role: SAUDI_ROLE,
      accent: '#FFB547',
      summary:
        'A content platform for NCAP ratings, assessments and safety data, built on a headless CMS with a Next.js front end and .NET admin APIs.',
      // REVIEW
      problem:
        'Ratings, assessments and safety data need to be published as fast, dynamic pages that content teams can manage without developers.',
      contribution: [
        'Integrated Umbraco Headless CMS with Next.js to serve dynamic, high-performance content pages.',
        'Designed and developed Admin APIs in .NET 10 Web API for content management.',
        'Implemented Keycloak authentication end to end, server side and client side.',
        'Built and customized Umbraco Document Types to model NCAP ratings, assessments and safety data.',
      ],
      challenges: [
        'Modelling structured rating and safety data inside a headless CMS.',
        'One identity flow across the Next.js client and the .NET APIs.',
      ],
      stack: ['Next.js', '.NET 10 Web API', 'Umbraco CMS v17', 'Keycloak', 'OAuth2', 'SQL Server'],
      architecture: [
        { label: 'Client', items: ['Next.js'] },
        { label: 'Identity', items: ['Keycloak · OAuth2'] },
        { label: 'Services', items: ['.NET 10 Admin APIs', 'Umbraco Headless'] },
        { label: 'Data', items: ['Document Types', 'SQL Server'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'energy-hackathon',
      name: 'Saudi Energy Hackathon Platform',
      category: 'Government Digital Platform',
      context: 'Ministry of Energy, Saudi Arabia · delivered through ' + LOGICTECA,
      role: SAUDI_ROLE,
      accent: '#4CFFE1',
      summary: 'Participant portal and coordinator screens with APIs for attendance, scheduling and roles.',
      problem: '',
      contribution: [
        'Built the participant portal and coordinator screens, plus APIs for attendance, scheduling and roles.',
        'Integrated virtual meeting APIs and delivered a responsive, accessible design across all modules.',
      ],
      challenges: [],
      stack: ['Angular 20', '.NET 10', 'ASP.NET Core Web API', 'Vertical Slice Architecture'],
      architecture: [
        { label: 'Personas', items: ['Participant portal', 'Coordinator screens'] },
        { label: 'Features', items: ['Attendance API', 'Scheduling', 'Roles'] },
        { label: 'Integrations', items: ['Virtual meeting APIs'] },
        { label: 'Delivery', items: ['Responsive, accessible UI'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'tourism',
      name: 'Tourism Digital Platform',
      category: 'Government Digital Platform',
      context: 'Ministry of Tourism, Saudi Arabia · delivered through ' + LOGICTECA,
      role: SAUDI_ROLE,
      accent: '#FFD36E',
      summary: 'RESTful APIs and responsive Angular pages, owning key features end to end.',
      problem: '',
      contribution: ['Developed RESTful APIs and responsive Angular pages, owning key features end to end.'],
      challenges: [],
      stack: ['Angular', '.NET Web API', 'SQL Server'],
      architecture: [
        { label: 'Client', items: ['Responsive Angular pages'] },
        { label: 'Services', items: ['RESTful .NET Web API'] },
        { label: 'Data', items: ['SQL Server'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'jordan-tawjihi',
      name: 'General Secondary Exams Platform',
      category: 'Education · Government Platform',
      context: 'General Secondary (Tawjihi) education, Jordan',
      role: 'Full-Stack Engineer',
      accent: '#7CC4FF',
      summary: 'A platform for Jordan’s General Secondary (Tawjihi) stage, built full stack on .NET 6 and Angular with Clean Architecture.',
      problem: '',
      contribution: ['Worked across the full stack, from the .NET 6 backend to the Angular frontend, following Clean Architecture.'],
      challenges: [],
      stack: ['.NET 6', 'Angular', 'Clean Architecture'],
      architecture: [
        { label: 'Client', items: ['Angular'] },
        { label: 'Backend', items: ['.NET 6'] },
        { label: 'Design', items: ['Clean Architecture'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'drakson',
      name: 'Drakson',
      category: 'Mobility · Provider Dashboard',
      context: 'Saudi car rental provider dashboard',
      // REVIEW: confirm your exact role on Drakson.
      role: 'Frontend Engineering',
      accent: '#FF5C7A',
      summary:
        'A bilingual dashboard for car rental providers, with real-time notifications, map routes, booking rescheduling and status tracking.',
      // REVIEW
      problem:
        'Rental providers need one live view of their bookings, with routes, status changes and instant alerts, in Arabic and English.',
      contribution: [
        'Built the dashboard in Angular 20 with standalone components, Signals and OnPush change detection.',
        'Added real-time notifications with Firebase Cloud Messaging.',
        'Drew delivery routes with Leaflet and OSRM.',
        'Implemented rescheduling and status tracking, with full Arabic/English RTL support.',
        'Shipped through GitLab CI/CD.',
      ],
      challenges: [
        'Keeping a live, notification-heavy UI fast with Signals and OnPush.',
        'A complete right-to-left layout alongside English.',
      ],
      stack: ['Angular 20', 'TypeScript', 'PrimeNG', 'Signals', 'Firebase FCM', 'Leaflet', 'OSRM', 'GitLab CI/CD'],
      architecture: [
        { label: 'UI', items: ['Standalone components', 'Signals · OnPush', 'AR/EN RTL'] },
        { label: 'Real-time', items: ['Firebase FCM'] },
        { label: 'Maps', items: ['Leaflet', 'OSRM routes'] },
        { label: 'Delivery', items: ['GitLab CI/CD'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'sas',
      name: 'SAS',
      category: 'Multi-Tenant SaaS · Healthcare & Education',
      context: 'SaaS for speech therapy and special education centers',
      role: 'Full-Stack Engineer',
      accent: '#B69CFF',
      summary:
        'A multi-tenant SaaS for speech therapy and special education centers, covering cases, assessments, therapy plans and sessions.',
      // REVIEW
      problem:
        'Therapy centers track each case across assessments, plans and sessions, and each center’s data has to stay fully separate.',
      contribution: [
        'Built the platform on ABP Framework and .NET 10.',
        'Implemented tenant isolation so every center has its own data.',
        'Built the cases, assessments, therapy plans and sessions modules.',
      ],
      challenges: ['Strict tenant isolation in a shared SaaS.', 'Modelling a clinical journey from assessment to sessions.'],
      stack: ['.NET 10', 'ABP Framework', 'Multi-Tenancy', 'DDD'],
      architecture: [
        { label: 'Tenants', items: ['Center A', 'Center B', 'Center N'] },
        { label: 'Modules', items: ['Cases', 'Assessments', 'Therapy Plans', 'Sessions'] },
        { label: 'Platform', items: ['ABP Framework', '.NET 10'] },
        { label: 'Data', items: ['Tenant-isolated storage'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'eureeca',
      name: 'Eureeca',
      category: 'FinTech · Equity Crowdfunding',
      context: 'Global equity crowdfunding platform · built at Agi Company',
      role: 'Full-Stack Developer',
      accent: '#3DE0E0',
      summary:
        'Back-end services for a global equity crowdfunding platform, with event-driven processing and secure payment workflows.',
      // REVIEW
      problem: 'Investment payments must be secure and processed reliably, even when work runs in the background.',
      contribution: [
        'Built ABP Framework back-end services following DDD and Clean Architecture, with an ASP.NET MVC front end.',
        'Used RabbitMQ for asynchronous, event-driven publish/subscribe processing.',
        'Integrated the Stripe and Checkout.com payment gateways with secure payment workflows.',
      ],
      challenges: ['Two payment gateways behind one secure workflow.', 'Decoupling services with events.'],
      stack: ['ABP Framework', '.NET 8', 'ASP.NET MVC', 'RabbitMQ', 'Stripe', 'Checkout.com'],
      architecture: [
        { label: 'Web', items: ['ASP.NET MVC'] },
        { label: 'Services', items: ['ABP · DDD', 'Payments'] },
        { label: 'Messaging', items: ['RabbitMQ Pub/Sub'] },
        { label: 'Gateways', items: ['Stripe', 'Checkout.com'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
    {
      id: 'medical-labs',
      name: 'Healthcare & Medical Labs Management System',
      category: 'Healthcare Management',
      context: 'Enterprise healthcare system · built at Agi Company',
      role: 'Full-Stack Developer',
      accent: '#FF8A4C',
      summary:
        'An enterprise healthcare system with Patients, Lab Results, Billing and Reports modules, serving several labs and hospitals.',
      // REVIEW
      problem: 'Several labs and hospitals need one system for patients, results and billing, with each one’s data kept apart.',
      contribution: [
        'Designed the system with DDD and Clean Architecture on ABP Framework and .NET 8.',
        'Built multi-tenant support for labs and hospitals.',
        'Developed RESTful APIs with role-based authorization through ABP Identity.',
      ],
      challenges: ['Multi-tenancy across organizations.', 'Role-based access to sensitive medical data.'],
      stack: ['ABP Framework', '.NET 8', 'DDD', 'Clean Architecture', 'Multi-Tenancy', 'ABP Identity'],
      architecture: [
        { label: 'Modules', items: ['Patients', 'Lab Results', 'Billing', 'Reports'] },
        { label: 'Security', items: ['ABP Identity · RBAC'] },
        { label: 'Domain', items: ['DDD · Clean Architecture'] },
        { label: 'Tenancy', items: ['Labs', 'Hospitals'] },
      ],
      impact: ['Multi-tenant support for 4 labs and hospitals'],
      images: [],
      links: [],
    },
    {
      id: 'proctoring',
      name: 'Online Proctoring System Upgrade',
      category: 'Assessment Systems',
      context: 'Online exam proctoring · built at Agi Company',
      role: 'Full-Stack Developer',
      accent: '#E6FF5C',
      summary:
        'A legacy ASP.NET MVC proctoring app rebuilt as an Angular 16 SPA on a .NET Core API, with AI identity checks before each exam.',
      // REVIEW
      problem: 'A legacy MVC application had to become a modern single-page app without losing its exam integrity checks.',
      contribution: [
        'Migrated the legacy ASP.NET MVC application to an Angular 16 SPA with a .NET Core API.',
        'Built a six-step hardware-testing wizard.',
        'Added AI face recognition and ID card verification.',
      ],
      challenges: ['Migrating a live legacy system.', 'Camera and hardware checks in the browser.'],
      stack: ['Angular 16', '.NET Core Web API', 'AI Face Recognition', 'ID Verification'],
      architecture: [
        { label: 'SPA', items: ['Angular 16', 'Hardware wizard'] },
        { label: 'Verification', items: ['Face recognition', 'ID card check'] },
        { label: 'API', items: ['.NET Core Web API'] },
        { label: 'Legacy', items: ['ASP.NET MVC → retired'] },
      ],
      impact: [],
      images: [],
      links: [],
    },
  ],

  collaborations: {
    intro:
      'Platforms for Saudi public-sector entities, delivered through my employer, where I lead the frontend team and manage delivery while building across the stack.',
    disclaimer:
      'These platforms were delivered by Logicteca Solutions, where I work. Organization names describe the context of the work. They do not imply a direct contract, partnership or endorsement. No official logos are shown.',
    hub: { label: 'Delivered through', name: LOGICTECA },
    items: [
      {
        name: 'Ministry of Industry',
        sector: 'Saudi Arabia · Government',
        relationship: 'Saudi Industry Hackathon Platform, delivered through Logicteca Solutions.',
        projectIds: ['industry-hackathon'],
        logo: '',
      },
      {
        name: 'Ministry of Energy',
        sector: 'Saudi Arabia · Government',
        relationship: 'Saudi Energy Hackathon Platform, delivered through Logicteca Solutions.',
        projectIds: ['energy-hackathon'],
        logo: '',
      },
      {
        name: 'NCAP Authority',
        sector: 'Saudi Arabia · Government',
        relationship: 'Saudi NCAP Platform (Inkab), delivered through Logicteca Solutions.',
        projectIds: ['ncap-inkab'],
        logo: '',
      },
      {
        name: 'Ministry of Tourism',
        sector: 'Saudi Arabia · Government',
        relationship: 'Tourism Digital Platform, delivered through Logicteca Solutions.',
        projectIds: ['tourism'],
        logo: '',
      },
    ],
  },

  saudi: {
    count: '9',
    title: 'Saudi projects',
    lead:
      'Platforms for the Ministry of Industry, the Ministry of Energy and the Ministry of Tourism, delivered through Logicteca Solutions, plus freelance work for Saudi education and business clients. The projects above are highlights, not the full list.',
    emblem: '',
  },

  skills: [
    {
      id: 'backend',
      title: 'Backend Engineering',
      color: '#5EA8FF',
      skills: ['C#', '.NET 8–10', 'ASP.NET Core Web API', 'Entity Framework Core', 'REST APIs', 'ABP Framework', 'Clean Architecture', 'SOLID', 'DDD', 'CQRS · MediatR', 'Vertical Slice'],
    },
    {
      id: 'frontend',
      title: 'Frontend Engineering',
      color: '#FF5C7A',
      skills: ['Angular 16–20', 'TypeScript', 'RxJS', 'Signals', 'Next.js', 'HTML', 'CSS / SCSS'],
    },
    {
      id: 'data',
      title: 'Databases',
      color: '#FFB547',
      skills: ['SQL Server', 'PostgreSQL', 'LINQ', 'Fluent API'],
    },
    {
      id: 'infra',
      title: 'Infrastructure & Integration',
      color: '#3DE0E0',
      skills: ['Docker', 'RabbitMQ', 'Distributed Systems', 'API Integrations', 'Keycloak · OAuth2', 'CI/CD', 'Stripe', 'Checkout.com'],
    },
    {
      id: 'ai',
      title: 'Artificial Intelligence',
      color: '#7CFFB2',
      skills: ['AI Integrations', 'AI Marking API', 'Face Recognition', 'Intelligent Automation', 'AI-Powered Applications'],
    },
  ],

  process: [
    { title: 'Discovery', verb: 'Understand', detail: 'Map the users, the business goal and the constraints before a single line of code.', outputs: ['Personas', 'Scope', 'Risks'] },
    { title: 'Architecture', verb: 'Design', detail: 'Choose boundaries and patterns that fit the problem: Clean Architecture, DDD, CQRS or Vertical Slices.', outputs: ['Domain model', 'API contracts', 'Data schema'] },
    { title: 'Engineering', verb: 'Build', detail: 'Ship features end to end, from the database to an accessible, responsive UI.', outputs: ['APIs', 'UI', 'Migrations'] },
    { title: 'Integration', verb: 'Connect', detail: 'Wire identity, payments, messaging, meetings and AI services into one reliable flow.', outputs: ['Keycloak', 'RabbitMQ', 'Gateways'] },
    { title: 'Testing', verb: 'Prove', detail: 'Check behaviour against real scenarios and every role before it reaches users.', outputs: ['Scenarios', 'Roles', 'Edge cases'] },
    { title: 'Deployment', verb: 'Ship', detail: 'Automate builds and releases so every change reaches production the same way.', outputs: ['CI/CD', 'Docker', 'Releases'] },
    { title: 'Optimization', verb: 'Refine', detail: 'Measure, then tune change detection, queries and payloads.', outputs: ['Performance', 'Feedback', 'Iteration'] },
  ],

  experience: [
    {
      company: LOGICTECA,
      title: 'Full Stack Developer · Frontend Team Lead & Project Manager on Saudi projects',
      period: 'Nov 2023 — Present',
      location: 'USA / Canada · Remote',
      summary: 'Government platforms for Saudi Arabia, from .NET 10 APIs to Angular 20 and Next.js front ends.',
      highlights: [
        'Saudi Industry Hackathon Platform — Ministry of Industry',
        'Saudi Energy Hackathon Platform — Ministry of Energy',
        'Saudi NCAP Platform (Inkab) — Ministry of Energy / NCAP Authority',
        'Tourism Digital Platform — Ministry of Tourism',
      ],
      projectIds: ['industry-hackathon', 'energy-hackathon', 'ncap-inkab', 'tourism'],
    },
    {
      company: 'EITESAL NGO',
      title: 'Full Stack .NET Instructor (Part-time)',
      period: 'Feb 2025 — Jul 2025',
      summary: 'Taught .NET full-stack development to 50 trainees.',
      highlights: [
        'C#, ASP.NET Core, Entity Framework Core and Angular',
        'Hands-on labs and code reviews on structure, data access and UI',
      ],
    },
    {
      company: 'Agi Company',
      title: 'Full Stack Developer',
      period: 'Oct 2022 — Oct 2023',
      summary: 'FinTech, healthcare, assessment and editor tooling, built with ABP, .NET and Angular.',
      highlights: [
        'Eureeca — global equity crowdfunding (FinTech)',
        'Healthcare & Medical Labs Management System',
        'Online Proctoring System Upgrade',
        'Pompa-G — Angular 18, Clean Architecture, CQRS with MediatR',
        'Math equation editor plugin for CKEditor (MathQuill, MathLive, MathJax)',
      ],
      projectIds: ['eureeca', 'medical-labs', 'proctoring'],
    },
    {
      company: 'Freelance',
      title: 'Full Stack Developer',
      period: 'Independent',
      summary: 'Products I built end to end for my own clients, from AI-powered education platforms to a multi-tenant SaaS.',
      highlights: [
        'AI Marker — AI exam marking for BMC university',
        'AI learning platform — TTI (Al Qimma Institute), Saudi Arabia',
        'WhatsApp messaging platform',
        'Car workshop app — AI finds a car’s faults and passes them to the technicians',
        'SAS — multi-tenant speech therapy SaaS on ABP Framework',
        'E-commerce accessories platform — Angular 17, .NET, EF Core and PostgreSQL',
      ],
      projectIds: ['ai-marker', 'sas'],
    },
  ],

  education: [
    { school: 'Information Technology Institute (ITI)', detail: 'Professional Web Development & BI · 9-month track · Intake 43', year: '2023' },
    { school: 'Fayoum University', detail: 'Faculty of Archaeology', year: '2022' },
  ],

  languages: ['Arabic — Native', 'English — Professional'],
};

export const visibleProjects = content.projects.filter((p) => p.visible !== false);
