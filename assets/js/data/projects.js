/* =========================================================
   GROWMATE - PROJECTS
   File: assets/js/data/projects.js
   ---------------------------------------------------------
   THIS IS THE ONLY FILE YOU NEED TO EDIT TO ADD OR CHANGE A PROJECT.

   Every project here shows up automatically on:
     - the Home page (the "featured" project + recent projects)
     - the Projects page (with filter buttons)
     - its own case study page:  project.html?p=THE-ID
     - service pages ("projects we've built")

   HOW TO ADD A NEW PROJECT
     1. Copy the "PROJECT TEMPLATE" block at the bottom of this file.
     2. Paste it inside the list, after the last project (keep the comma between projects).
     3. Fill in the details. Delete any section you don't need.
     4. Put its screenshots in  assets/images/projects/
     5. Add its page to sitemap.xml:  https://www.growmate.co.uk/project.html?p=THE-ID

   RULES THAT KEEP IT WORKING
     - Text goes inside quotes: 'like this'
     - If your text has an apostrophe, write it as \'  (example: 'customer\'s order')
     - Every item ends with a comma, except the very last one in a list
     - After saving, open the Projects page. If it is empty, press F12 → Console
       to see which line has a mistake.
   ========================================================= */

window.GROWMATE_PROJECTS = [

    /* ===================================================== */
    /* PROJECT 1: NEXURA INTERIORS                           */
    /* ===================================================== */
    {
        id: 'nexura',                       // used in the link: project.html?p=nexura
        name: 'Nexura Interiors',
        featured: true,                     // true = big "Featured Project" on the Home page (only one project)
        status: 'live',                     // 'live' or 'in-progress'
        liveUrl: 'https://www.nexurainteriors.co.uk',   // leave '' if there is no live link

        // Which filter buttons it appears under on the Projects page.
        // Choose from: website, ecommerce, system, app, booking, ads
        categories: ['website', 'ecommerce', 'system'],

        tags: ['Online Store', 'Admin Dashboard', 'PayPal'],

        // Short text for project cards
        cardText: 'A full-stack e-commerce platform for a UK supplier of premium wall panels, with PayPal, card and Apple Pay checkout, and a real-time admin dashboard.',

        // Case study page
        headline: 'A complete, production-ready e-commerce platform for a UK supplier of premium wall panels and interior materials, designed, built and deployed end to end.',
        facts: [
            { label: 'Client',   value: 'Nexura Interiors' },
            { label: 'Industry', value: 'Building & Interior Materials' },
            { label: 'Location', value: 'United Kingdom' },
            { label: 'Year',     value: '2026' }
        ],

        images: {
            cover:  { src: 'assets/images/projects/nexura-interior.webp', alt: 'Nexura Interiors online store home page' },
            mobile: { src: 'assets/images/projects/nexura-interior-mobile.webp', alt: 'Nexura Interiors store on a mobile phone' }
        },
        gallery: [
            { src: 'assets/images/projects/nexura-interior-dashboard.webp', alt: 'Nexura Interiors admin sales dashboard', caption: 'Admin dashboard: revenue, refunds, profit, orders and stock at a glance.', type: 'desktop' },
            { src: 'assets/images/projects/nexura-interior-mobile.webp', alt: 'Nexura Interiors store on a mobile phone', caption: 'Fully responsive, tested down to 240px screens.', type: 'mobile' }
        ],

        client: 'Nexura Interiors is a UK-based online store for premium wall panels and interior materials, delivered to the customer\'s door.',

        challenge: {
            intro: 'Nexura needed far more than a brochure website. They needed a real online shop that could take payments safely, handle orders from start to finish, and give the owner a clear view of the business.',
            points: [
                'A fast, premium store that works perfectly on every phone',
                'Safe payments with PayPal, card and Apple Pay',
                'Full order journey: tracking, cancellations, returns and refunds',
                'Live sales, profit and stock figures for the owner',
                'Strong security for customer accounts and payments'
            ]
        },

        solution: {
            intro: 'We designed, built and deployed the complete platform end to end: backend, frontend, database, cloud hosting and automatic deployments.',
            blocks: [
                {
                    icon: 'fas fa-store',
                    title: 'Customer Features',
                    points: [
                        'Product catalogue with categories, search, filters and sorting',
                        'Image galleries, bulk pricing tiers and stock tracking',
                        'Basket, guest checkout, coupons and delivery options',
                        'Secure payments via PayPal, card and Apple Pay',
                        'Order tracking, cancellations, returns and automated refunds',
                        'Wishlist that works for guests and merges on sign-in',
                        'Verified-purchase reviews with "Helpful" votes and store replies',
                        'Back-in-stock alerts, abandoned-basket reminders and newsletter',
                        'Google sign-in, email verification and password reset',
                        'WhatsApp chat and a contact form with branded emails'
                    ]
                },
                {
                    icon: 'fas fa-chart-pie',
                    title: 'Admin Panel',
                    points: [
                        'Sales dashboard with revenue, refunds, profit/loss, trends and top products',
                        'Real-time order updates with SignalR, no page refresh needed',
                        'Product and category management with automatic WebP images and thumbnails',
                        'Low-stock alerts, coupon management and review moderation',
                        'Customer management with account blocking'
                    ]
                },
                {
                    icon: 'fas fa-shield-halved',
                    title: 'Security',
                    points: [
                        'Short-lived JWT access tokens with rotating refresh tokens in httpOnly cookies',
                        'Refresh-token reuse detection and inactivity session timeout',
                        'Rate limiting, strict CORS, security headers and server-side validation',
                        'Instant session revocation for blocked accounts and after password resets'
                    ]
                },
                {
                    icon: 'fas fa-gauge-high',
                    title: 'Performance & Quality',
                    points: [
                        'Page weight cut by about 73% with thumbnails and smarter loading',
                        'Server-side pagination, batched API calls, query optimisation and caching',
                        'Fully responsive, tested on screens as small as 240px',
                        'Custom domain with managed SSL'
                    ]
                }
            ]
        },

        // Big numbers shown on the case study page (only use real numbers)
        highlights: [
            { value: '90',   label: 'PageSpeed (mobile)' },
            { value: '99',   label: 'PageSpeed (desktop)' },
            { value: '100',  label: 'SEO & Best Practices' },
            { value: '~73%', label: 'Lighter pages' }
        ],

        // Technology, in groups
        tech: [
            { group: 'Backend',  items: ['ASP.NET Core Web API (.NET 10)', 'Entity Framework Core', 'SQL Server'] },
            { group: 'Frontend', items: ['React', 'Vite', 'Tailwind CSS'] },
            { group: 'Cloud',    items: ['Azure App Service', 'Azure SQL', 'Azure Static Web Apps'] },
            { group: 'DevOps',   items: ['GitHub Actions CI/CD', 'Custom domain + SSL'] },
            { group: 'Extras',   items: ['SignalR (real-time)', 'Serilog (logging)', 'PayPal'] }
        ],

        benefits: [
            { icon: 'fas fa-cart-shopping', title: 'Sell online, day and night', text: 'Customers can browse, check out as a guest and pay by PayPal, card or Apple Pay at any time.' },
            { icon: 'fas fa-bolt', title: 'Live numbers, no refresh', text: 'New orders appear on the dashboard instantly, with revenue, refunds and profit for any period.' },
            { icon: 'fas fa-rotate-left', title: 'Less admin work', text: 'Returns, refunds, stock alerts and basket reminders run automatically.' },
            { icon: 'fas fa-lock', title: 'Customers stay safe', text: 'Modern token security, rate limiting and instant session revocation protect every account.' }
        ],

        cta: { title: 'Want an online store like this?', text: 'Tell us what you sell. The first conversation is free.', service: 'systems' }
    },


    /* ===================================================== */
    /* PROJECT 2: AL NASR SCHOOL SYSTEM                      */
    /* ===================================================== */
    {
        id: 'alnasr',
        name: 'Al Nasr School System',
        featured: false,
        status: 'in-progress',
        liveUrl: '',

        categories: ['website', 'system'],
        tags: ['School Website', 'School Management System', 'In Progress'],

        cardText: 'A school website and a full school management system for Pre-School to Class 8: admissions, attendance, fees, exams and parent communication.',

        headline: 'A school website and a complete school management system for Pre-School to Class 8, built the way a production system should be built.',
        facts: [
            { label: 'Client',   value: 'Al Nasr School System' },
            { label: 'Industry', value: 'Education' },
            { label: 'Classes',  value: 'Pre-School to Class 8' },
            { label: 'Status',   value: 'In progress' }
        ],

        images: {
            cover: { src: 'assets/images/projects/al-nasr-school.webp', alt: 'Al Nasr School System website home page' }
        },
        gallery: [],

        client: 'Al Nasr School System teaches children from Pre-School to Class 8 in a safe, caring and disciplined environment. The school wanted to move admissions, records and parent communication online.',

        challenge: {
            intro: 'The school needed one secure system for its daily work, connected to its website, so staff, teachers and parents could do more online.',
            points: [
                'Let parents apply for admission online',
                'Keep student and teacher records in one safe place',
                'Take daily attendance quickly',
                'Create fee vouchers and track payments',
                'Record exam marks and print report cards',
                'Send announcements to parents'
            ]
        },

        solution: {
            intro: 'The project has two parts: a public school website for parents, and a secure school management system behind it.',
            blocks: [
                {
                    icon: 'fas fa-globe',
                    title: 'School Website (done)',
                    points: [
                        'Home, About, Academics, Admissions, Fees, Gallery and Contact pages',
                        '"Admissions Open" banner with Apply Now and Book a Visit buttons',
                        'Built with HTML, CSS and JavaScript'
                    ]
                },
                {
                    icon: 'fas fa-school',
                    title: 'School Management System (in progress)',
                    points: [
                        'Online admissions, connected to the school website',
                        'Student and teacher management',
                        'Daily attendance',
                        'Fee vouchers and payments',
                        'Exams, marks and report cards',
                        'Announcements and parent communication'
                    ]
                },
                {
                    icon: 'fas fa-user-lock',
                    title: 'Secure Role-Based Access',
                    points: [
                        'JWT authentication',
                        'Separate access for Admin, Teacher, Parent and Student',
                        'Server-side validation with FluentValidation'
                    ]
                },
                {
                    icon: 'fas fa-layer-group',
                    title: 'Clean Architecture',
                    points: [
                        'Api, Application, Domain and Infrastructure layers',
                        'Easy to test, maintain and grow',
                        'API documentation with Swagger',
                        'Structured logging with Serilog'
                    ]
                }
            ]
        },

        // Progress list (only for 'in-progress' projects). done: true or false
        progress: [
            { label: 'School website design', done: true },
            { label: 'Backend API and SQL Server database design', done: false },
            { label: 'Admissions, students and teachers modules', done: false },
            { label: 'Attendance, fees, exams and announcements', done: false }
        ],

        highlights: [],

        tech: [
            { group: 'Backend',      items: ['ASP.NET Core 8 Web API', 'Entity Framework Core', 'SQL Server'] },
            { group: 'Security',     items: ['JWT authentication', 'Role-based access'] },
            { group: 'Architecture', items: ['Clean Architecture', 'Swagger', 'Serilog', 'FluentValidation'] },
            { group: 'Website',      items: ['HTML', 'CSS', 'JavaScript'] }
        ],

        benefits: [
            { icon: 'fas fa-clock', title: 'Less paperwork', text: 'Attendance, fees and marks are recorded once and stay organised.' },
            { icon: 'fas fa-pen-to-square', title: 'Admissions start online', text: 'Parents can apply from the school website at any time.' },
            { icon: 'fas fa-comments', title: 'Parents stay informed', text: 'Announcements and report cards reach parents without extra phone calls.' }
        ],

        cta: { title: 'Need a system for your school?', text: 'Tell us how your school works. The first conversation is free.', service: 'systems' }
    }

    /* Add the next project here. Remember the comma after the } above! */

];


/* =========================================================
   PROJECT TEMPLATE (copy everything between the lines)
   ---------------------------------------------------------
    ,{
        id: 'my-project',
        name: 'Project Name',
        featured: false,
        status: 'live',
        liveUrl: 'https://www.example.co.uk',
        categories: ['website'],
        tags: ['Business Website'],
        cardText: 'One or two sentences for the project card.',
        headline: 'One sentence for the top of the case study page.',
        facts: [
            { label: 'Client',   value: 'Client Name' },
            { label: 'Industry', value: 'Their Industry' },
            { label: 'Location', value: 'Town, UK' },
            { label: 'Year',     value: '2027' }
        ],
        images: {
            cover: { src: 'assets/images/projects/my-project.webp', alt: 'Describe the screenshot' }
        },
        gallery: [],
        client: 'Who the client is, in 2-3 sentences.',
        challenge: {
            intro: 'What problem they had.',
            points: ['Need one', 'Need two']
        },
        solution: {
            intro: 'What we built.',
            blocks: [
                { icon: 'fas fa-globe', title: 'Website', points: ['Feature one', 'Feature two'] }
            ]
        },
        highlights: [],
        tech: [
            { group: 'Website', items: ['HTML', 'CSS', 'Bootstrap'] }
        ],
        benefits: [
            { icon: 'fas fa-star', title: 'Benefit', text: 'What it means for the business.' }
        ],
        cta: { title: 'Want something similar?', text: 'The first conversation is free.', service: 'websites' }
    }
   ========================================================= */
