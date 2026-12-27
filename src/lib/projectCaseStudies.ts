import type { Work } from "@/types";

/**
 * Migration dataset used ONLY by the authenticated one-click
 * "Sync Case Studies" action in /admin/works.
 * Public pages and SSR never import or override live Firestore records with this file.
 */
export interface CaseStudyOverride {
  match: RegExp;
  category?: string;
  client?: string;
  liveUrl?: string;
  githubUrl?: string;
  specs?: string;
  tags?: string[];
  description: string;
  caseStudy: string;
}

export const PROJECT_CASE_STUDIES: CaseStudyOverride[] = [
  {
    match: /hanumagiri/i,
    category: "Client Project",
    client: "Hanumagiri Temple, Ishwaramangala",
    liveUrl: "https://hanumagiri.in",
    specs:
      "Laravel 12, PHP 8.3, Blade, Tailwind CSS, JavaScript, Vite, MySQL, Hostinger, Cloudflare",
    tags: ["Laravel 12", "MySQL", "Multilingual", "Cloudflare", "SEO"],
    description:
      "A centralized, bilingual (Kannada & English) temple management and digital services platform for Hanumagiri Temple, Ishwaramangala.",
    caseStudy: `# Hanumagiri.in — Temple Management & Digital Services Platform

### Project Overview
A comprehensive digital platform developed for **Hanumagiri Temple, Ishwaramangala**, to strengthen its online presence, digitize institutional information, and simplify access to temple services for devotees.

### Problem Statement
Devotees needed a centralized platform to access temple information, seva details, accommodation facilities, events, and announcements. Temple administrators also needed an efficient way to manage digital content without depending on developers for every update.

### Solution & Key Features
- Bilingual website supporting **Kannada and English**
- Seva information and WhatsApp-based booking assistance
- Guesthouse information and accommodation enquiries
- Temple events and announcements
- Image, video, and audio galleries
- Donation information with QR codes
- Goshala, theme park, and Vaidehi Sabha information
- Administrative dashboard for content, dynamic page, and site configuration management
- Search engine optimization and XML sitemap integration

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Backend | Laravel 12, PHP 8.3 |
| Frontend | Blade, Tailwind CSS, JavaScript, Vite |
| Database | MySQL |
| Hosting | Hostinger Cloud Startup |
| CDN & Security | Cloudflare |
| SEO | Google Search Console, XML Sitemap |

### Technical Contributions
Full-stack development, MySQL database design, multilingual implementation, production deployment, Cloudflare CDN configuration, caching, technical SEO, and production troubleshooting.

### Case Study Focus
Digital transformation of a traditional religious institution through a centralized, multilingual, and scalable web platform.`,
  },
  {
    match: /profileme/i,
    category: "SaaS Product",
    client: "Personal Product",
    liveUrl: "https://profileme.tech",
    specs: "Next.js, MongoDB, Server-Side Rendering, html2canvas, jsPDF",
    tags: ["Next.js", "MongoDB", "SaaS", "SSR", "PDF Export"],
    description:
      "A full-stack SaaS portfolio and resume builder enabling students and professionals to create shareable profiles and export PDF resumes without coding.",
    caseStudy: `# ProfileMe.tech — Portfolio & Resume Builder SaaS

### Project Overview
A full-stack SaaS platform that enables students, professionals, and job seekers to create digital portfolios and professional resumes without requiring programming knowledge.

### Problem Statement
Creating a professional portfolio traditionally requires technical knowledge, hosting configuration, and considerable design effort, while existing resume-building workflows are often disconnected from personal portfolio websites.

### Solution & Key Features
- Instant personal portfolio generation
- Dynamic portfolio and resume templates
- Real-time content customization
- Personalized, shareable profile URLs
- Resume generation and PDF export
- Light and dark themes
- Profile analytics
- Server-side rendering (SSR) for improved discoverability

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Framework | Next.js |
| Database | MongoDB |
| Rendering | Server-Side Rendering |
| PDF Generation | html2canvas, jsPDF |
| Architecture | Full-stack SaaS application |

### Technical Contributions
Dynamic template architecture, user-specific routing, reusable UI components, PDF generation, responsive design, and production deployment.

### Impact & Focus
- **80+ reported users** based on project history
- Simplifies personal branding and professional portfolio creation through a self-service SaaS platform.`,
  },
  {
    match: /edu\s*research/i,
    category: "Client Project",
    client: "Eduresearch",
    liveUrl: "https://eduresearch.in",
    specs: "Laravel, PHP, MySQL, Hostinger, Caching & CDN",
    tags: ["Laravel", "MySQL", "Performance", "CDN", "Load Testing"],
    description:
      "An education-oriented web platform engineered for high availability, database reliability, caching, and CDN performance under concurrent student traffic.",
    caseStudy: `# Eduresearch.in — Educational Web Platform

### Project Overview
An education-oriented web platform designed to deliver digital educational services and resources while supporting substantial concurrent usage.

### Problem Statement
An educational platform requires reliable availability, responsive performance, and stable infrastructure, particularly during periods of increased student activity.

### Solution & Technical Contributions
- Web application development and deployment
- MySQL database connectivity and hosting configuration
- Server-side performance optimization
- Caching and CDN integration
- Load and stress testing
- Production error diagnosis (resolving Laravel HTTP 500 and DB connection issues)

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Backend | Laravel, PHP |
| Database | MySQL |
| Hosting | Hostinger |
| Performance | Caching and CDN |

### Case Study Focus
Performance optimization, database stability, and production reliability for an education-oriented digital platform.`,
  },
  {
    match: /swwadishta/i,
    category: "Web & Mobile App",
    client: "Swwadishta",
    liveUrl: "https://swwadishta.havyas.in",
    specs: "React.js, React Native, Node.js, Express.js, MongoDB, Stripe API",
    tags: ["MERN", "React Native", "Stripe", "E-Commerce", "REST APIs"],
    description:
      "A full-stack B2C food ordering and delivery ecosystem across web and React Native mobile with Stripe payments and order lifecycle tracking.",
    caseStudy: `# Swwadishta — Web & Mobile Food Ordering Platform

### Project Overview
A full-stack food ordering and delivery application providing customers with a unified digital platform to browse food products, place orders, make payments, and track order progress.

### Problem Statement
Traditional food ordering workflows rely on manual coordination between customers and restaurants, making order management, payment processing, and customer communication inefficient.

### Solution & Key Features
- Customer authentication
- Food product and menu browsing
- Shopping cart management
- Online order placement and lifecycle tracking
- Secure online payment integration via Stripe
- Administrative management
- Web and React Native mobile application interfaces

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Web Frontend | React.js |
| Mobile Application | React Native |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Payment Gateway | Stripe API |
| Architecture | MERN, REST APIs |

### Technical Contributions
Full-stack development, Stripe payment gateway integration, REST API design, MongoDB data modelling, order lifecycle management, and React Native mobile development.`,
  },
  {
    match: /mane\s*maddu/i,
    category: "Healthcare & Wellness",
    client: "Mane Maddu",
    description:
      "A digital platform focused on organizing and presenting traditional home remedies, natural healthcare, and wellness information.",
    caseStudy: `# Mane Maddu — Traditional Wellness Platform

### Project Overview
A digital platform associated with traditional home remedies, natural healthcare, and wellness information.

### Problem Statement
Traditional home remedies and wellness knowledge are often scattered across disconnected sources, making structured discovery difficult.

### Project Scope & Focus
- Digital presentation and categorization of traditional remedies
- Simplified information discovery for wellness-related content
- Responsive and accessible user interface
- Digital preservation of traditional wellness knowledge`,
  },
  {
    match: /ashirvad/i,
    category: "Business Website",
    client: "Ashirvad Events",
    description:
      "A digital business platform showcasing event management services, past event galleries, and customer enquiry workflows.",
    caseStudy: `# Ashirvad Events — Event Management Platform

### Project Overview
A digital business platform for presenting event management services, showcasing previous events, and generating customer enquiries.

### Problem Statement
Event management businesses often rely heavily on social media and referrals; a dedicated website centralizes service details and strengthens brand credibility.

### Project Scope & Focus
- Business and service presentation
- Event portfolio and visual gallery
- Customer enquiry and contact integration
- Responsive website design and digital branding`,
  },
  {
    match: /dhaai/i,
    category: "E-Commerce",
    client: "Dhaai Store",
    liveUrl: "https://dhaai.store",
    description:
      "A retail digital storefront for the Dhaai brand, including a dedicated web presence for its herbal product segment at herbals.dhaai.store.",
    caseStudy: `# Dhaai Store — Retail & Herbal Brand Storefront

### Project Overview
A retail-oriented digital project for the Dhaai brand, featuring the main storefront (**dhaai.store**) and a dedicated web presence for its herbal product segment (**herbals.dhaai.store**).

### Problem Statement
Retail businesses need a centralized digital presence to showcase products, communicate brand identity, and reach customers beyond physical sales channels.

### Project Scope & Focus
- Digital storefront development and product categorization
- Brand-specific website design across dedicated product segments
- Domain and subdomain configuration (\`dhaai.store\` and \`herbals.dhaai.store\`)
- Responsive customer experience`,
  },
  {
    match: /pinnacle/i,
    category: "Event Technology",
    client: "Intercollegiate Fest",
    liveUrl: "https://event-site-client.vercel.app/",
    specs: "React.js, Node.js, Express.js, MongoDB, Role-Based Auth, Vercel",
    tags: ["MERN", "Event Tech", "Role-Based Auth", "Vercel"],
    description:
      "A full-stack intercollegiate fest management platform streamlining online event registrations, team coordination, and role-based admin access.",
    caseStudy: `# Pinnacle2K25 — Intercollegiate Fest Management Platform

### Project Overview
A full-stack event management platform developed for a state-level intercollegiate college fest to streamline event registrations and administrative operations.

### Problem Statement
Managing intercollegiate events manually creates friction in participant registration, data consolidation, coordination, and administrative access control.

### Solution & Key Features
- Centralized fest schedule and event information
- Online event registration and participant/team management
- Role-based authentication and administrative access control
- Backend APIs for registration management
- Responsive event website deployed on Vercel

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | Role-based authentication |
| Hosting | Vercel |
| Architecture | MERN |

### Technical Contributions & Impact
- Full-stack application development, registration workflow implementation, access control, backend API development, and deployment
- Supported **20+ participating teams**`,
  },
  {
    match: /connect/i,
    category: "Full-Stack App",
    client: "Personal Project",
    specs: "React.js, Node.js, Express.js, MongoDB, JWT, Vercel",
    tags: ["MERN", "JWT", "MongoDB", "Optimistic UI", "REST APIs"],
    description:
      "A full-stack social networking platform featuring JWT authentication, user profiles, feeds, nested comments, optimistic UI updates, and an admin app.",
    caseStudy: `# Connect — Social Media Platform

### Project Overview
A full-stack social networking application enabling users to create profiles, publish content, and engage with other users through real-time social interactions.

### Problem Statement
A social networking platform requires efficient content management, secure authentication, responsive interactions, and reliable data relationships between users, posts, and comments.

### Solution & Key Features
- User registration and JWT-based authentication/authorization
- Personal user profiles and post creation
- Social media feed with like/unlike functionality
- Comment management with nested comment hierarchies
- Optimistic UI updates for responsive interactions
- Separate administrative application

### Technical Architecture

| Component | Technology |
| :--- | :--- |
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT |
| Hosting | Vercel |
| Architecture | MERN, REST APIs |

### Technical Challenges Addressed

| Challenge | Technical Approach |
| :--- | :--- |
| Secure user sessions | JWT authentication |
| Managing relationships | MongoDB data modelling |
| Responsive interactions | Optimistic UI updates |
| Comment hierarchies | Nested comment implementation |
| Separation of concerns | Modular backend architecture |`,
  },
  {
    match: /ajjavara/i,
    category: "Client Project",
    client: "Mahishamardhini Temple, Ajjavara",
    liveUrl: "https://mahishamardhiniajjvr.in",
    description:
      "An institutional website for Mahishamardhini Temple at Ajjavara presenting temple history, sevas, festivals, photo gallery, and devotee contact details.",
    caseStudy: `# Ajjavara Temple — Institutional Digital Presence

### Project Overview
A website for **Mahishamardhini Temple, Ajjavara** (\`mahishamardhiniajjvr.in\`), establishing the temple's digital presence and improving accessibility for devotees.

### Problem Statement
Traditional religious institutions often rely on physical visits and local word-of-mouth to share information about temple activities, religious services, and upcoming festivals.

### Project Scope & Focus
- Temple history and institutional information
- Presentation of religious services, cultural content, and festival schedules
- Photo gallery, contact, and location details
- Mobile-responsive design, hosting, and domain configuration`,
  },
  {
    match: /akanksha/i,
    category: "Nonprofit",
    client: "Akanksha Charitable Trust",
    liveUrl: "https://akankshatrust.in",
    description:
      "An independent nonprofit website for Akanksha Charitable Trust replacing a third-party subdomain with structured initiatives, reports, and technical SEO.",
    caseStudy: `# AkankshaTrust.in — NGO Digital Transformation

### Project Overview
An independent website developed for **Akanksha Charitable Trust** to strengthen its digital identity, improve public visibility, and communicate its social initiatives.

### Problem Statement
The organization previously relied on a third-party subdomain, limiting its independent brand identity, content management flexibility, and search discoverability.

### Solution & Key Features
- Independent organizational website (\`akankshatrust.in\`)
- About, social initiatives, donation, and volunteer participation sections
- Annual report and CSR partnership presentation
- Technical SEO, Google Search Console integration, XML sitemap, and canonical URL indexing

### Technical Contributions
Website development, domain configuration, production deployment, technical SEO, indexing troubleshooting, and structured content management.`,
  },
  {
    match: /youtube/i,
    category: "Personal Project",
    client: "Personal Project",
    liveUrl: "https://youtube.havyas.in",
    githubUrl: "https://github.com/HavyasU/Youtube-clone",
    specs: "React, Rapid API, Responsive UI",
    tags: ["React", "API", "Video Streaming", "UI/UX"],
    description:
      "A functional YouTube web application built with React and Rapid API featuring dynamic search, video feeds, infinite scroll, and a responsive video player.",
    caseStudy: `# React YouTube Clone — Video Streaming Interface

### Project Overview
A personal front-end video streaming web application built with **React** and **Rapid API** to browse, search, and play video content smoothly across screen sizes.

### Problem Statement
Video streaming interfaces handle continuous media feeds, dynamic search queries, and playback state management while keeping thumbnail grids responsive and performant.

### Solution & Key Features
- Dynamic video feeds powered by **Rapid API**
- Video search workflow and category browsing
- Infinite scroll for continuous feed loading
- Responsive video player interface
- Optimized rendering of video thumbnails and list views

### Source & Live Link
- Repository: [github.com/HavyasU/Youtube-clone](https://github.com/HavyasU/Youtube-clone)
- Live URL: [youtube.havyas.in](https://youtube.havyas.in)`,
  },
];

export function findCaseStudyOverride(work: Work): CaseStudyOverride | null {
  const haystack = `${work.title || ""} ${work.liveUrl || ""}`;
  return PROJECT_CASE_STUDIES.find((entry) => entry.match.test(haystack)) || null;
}
