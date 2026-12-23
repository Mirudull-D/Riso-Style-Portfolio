export const links = {
  github: 'https://github.com/Mirudull-D',
  linkedin: 'https://www.linkedin.com/in/mirudull-d',
  email: 'd.mirudull@gmail.com',
  resume: import.meta.env.VITE_HAS_RESUME ? '/resume.pdf' : null,
}

export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
]

export const projects = [
  {
    slug: 'bnpl',
    name: 'BNPL Decision Engine',
    tone: 'lime',
    line: 'Says yes or no to a loan in under a second, and shows its reasons.',
    desc: 'High-performance 2-stage credit decision engine for Buy Now Pay Later services. An Isolation Forest fraud gate feeds a Logistic Regression pre-qualification, then XGBoost makes the final decision with SHAP explanations.',
    tags: ['Python', 'XGBoost', 'FastAPI', 'Scikit-learn', 'SHAP'],
    github: 'https://github.com/Mirudull-D/BNPL-ML-Pipeline',
    demoTitle: 'Apply for credit',
    demoHint: 'Change the applicant and watch the decision move. This is a toy formula running in your browser, not the trained model.',
    steps: [
      ['Fraud gate', 'Isolation Forest looks for applications that do not resemble the rest, and stops them before any credit maths happens.'],
      ['Pre-qualification', 'Logistic Regression clears out the easy cases in about 2ms, so the heavy model only runs when it has to.'],
      ['Final decision', 'XGBoost scores what is left, and SHAP explains which facts pushed the answer each way.'],
    ],
    figure: ['~670ms', 'P99 latency, inside a 2s SLA'],
  },
  {
    slug: 'kiro',
    name: 'Kiro Pro',
    tone: 'blue',
    line: 'Runs a small Indian business from inside WhatsApp.',
    desc: 'WhatsApp-native AI business OS for Indian SMBs. Handles orders in any language, voice notes via Whisper and image analysis via Llama Vision. Auto-generates GST invoices, processes Razorpay payments and syncs to Google Sheets.',
    tags: ['Node.js', 'TypeScript', 'PostgreSQL', 'Groq LLM', 'Prisma'],
    github: 'https://github.com/Mirudull-D/Kiro',
    demoTitle: 'Send the shop an order',
    demoHint: 'Pick a message and it turns into a bill. The replies here are scripted, with sample prices.',
    steps: [
      ['Listen', 'Text in any language goes straight in. Voice notes pass through Whisper, and photos through Llama Vision.'],
      ['Bill', 'The order becomes a GST invoice without anyone opening a spreadsheet.'],
      ['Settle', 'Razorpay takes the payment and the sale lands in Google Sheets.'],
    ],
    figure: ['Any language', 'typed, spoken or photographed'],
  },
  {
    slug: 'giom',
    name: 'Giom',
    tone: 'pink',
    line: 'A complete shopping app, from first swipe to order placed.',
    desc: 'Full-featured e-commerce mobile app built with React Native and Expo Router. Complete shopping flow: onboarding, auth, product discovery, cart, checkout, orders and profile. Modular architecture with Context API state management and custom hooks.',
    tags: ['React Native', 'Expo Router', 'TypeScript', 'Context API', 'Axios'],
    github: 'https://github.com/Mirudull-D/Giom_front-end',
    demoTitle: 'Go shopping',
    demoHint: 'Swipe right to keep, left to skip, then check out. A small web sketch of the flow, with made-up products.',
    steps: [
      ['Discover', 'Onboarding and auth lead into product discovery, with Expo Router giving every screen a real route.'],
      ['Collect', 'Cart state lives in Context, so every screen agrees on what you picked.'],
      ['Check out', 'Checkout, order history and profile close the loop. Custom hooks keep the screens thin.'],
    ],
    figure: ['Seven stops', 'onboarding to profile'],
  },
  {
    slug: 'servesync',
    name: 'ServeSync',
    tone: 'lilac',
    line: 'Keeps a restaurant and its kitchen on the same page.',
    desc: 'Production-ready restaurant ordering backend. Customer authentication, order management with Prisma transactions for atomic consistency, kitchen dashboard APIs and a full order status lifecycle.',
    tags: ['Express.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'JWT', 'Zod'],
    github: 'https://github.com/Mirudull-D/ServeSync',
    demoTitle: 'Run the kitchen',
    demoHint: 'Place orders and push them down the rail. Then break one on purpose. This is a simulation of the backend rules.',
    steps: [
      ['Check', 'JWT says who is ordering, and Zod says whether the order makes sense.'],
      ['Commit', 'Prisma transactions save the whole order or none of it. Half an order never reaches the kitchen.'],
      ['Serve', 'Each order moves one way: placed, preparing, ready, completed.'],
    ],
    figure: ['All or nothing', 'every order is one transaction'],
  },
]

export const about = {
  statement:
    'I write code the way a letterpress operator sets type — one deliberate decision at a time. Every system I build is an argument for clarity, stripped of ornament, obsessed with structure.',
  body: [
    "I've spent three years turning complex problems into interfaces that feel inevitable. The kind of software where users don't notice the engineering — they just move through it. That invisibility is the craft.",
    "When I'm not building, I'm sketching type hierarchies on dot-grid notebooks or hunting for the perfect dosa at 2 AM in Besant Nagar. The hunger for precision carries over.",
  ],
  stats: [
    ['1+', 'years experience'],
    ['12+', 'projects built'],
  ],
}

export const phases = [
  { name: 'Think', tone: 'lime', desc: "Every project starts by sitting in the problem until the constraints become the architecture. I don't sketch solutions — I sketch questions until the right one collapses into an answer." },
  { name: 'Make', tone: 'blue', desc: 'I build in layers — data first, logic second, surface last. The interface is the final argument, not the first draft. Code is revised the way prose is revised: ruthlessly.' },
  { name: 'Ship', tone: 'orange', desc: "Shipping is a verb, not a milestone. Every deployment is an opinion. I optimize for the moment the user forgets they're using software." },
]

export const stack = [
  { group: 'Interface', tone: 'blue', items: ['React', 'Vite', 'HTML', 'CSS', 'Tailwind', 'Framer Motion', 'GSAP'] },
  { group: 'Server', tone: 'orange', items: ['FastAPI', 'Spring Boot', 'Node', 'REST APIs', 'JWT', 'PostgreSQL', 'MySQL', 'Redis'] },
  { group: 'Languages', tone: 'lime', items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'Bash', 'SQL'] },
  { group: 'Shipping', tone: 'lilac', items: ['Docker', 'Nginx', 'Vercel', 'GitHub Actions', 'Linux', 'Postman', 'Firebase'] },
]

export const experience = [
  {
    company: 'Cexnea Systems',
    role: 'Fullstack Developer Intern',
    from: 'Mar 2025',
    to: 'Present',
    desc: 'Building production full stack systems at Cexnea Systems across frontend and backend.',
    tags: ['React', 'Node', 'FastAPI', 'PostgreSQL', 'REST APIs'],
    tone: 'blue',
  },
  {
    company: 'Sketch SRM',
    role: 'R&D Lead',
    from: 'Feb 2024',
    to: 'Present',
    desc: 'Leading research initiatives and mentoring students in web technologies at SRM Institute.',
    tags: ['HTML', 'CSS', 'JavaScript', 'React', 'Technical mentoring'],
    tone: 'orange',
  },
]
