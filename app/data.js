// Edit your details here: every page section and the page title read from this file.

export const profile = {
  name: "Leng Soknao",
  role: "Full Stack Developer",
  location: "Phnom Penh, Cambodia",
  email: "soknao2003@gmail.com",
  status: "Available for work",
  phone: "015 459 841", // "" hides it
  github: "https://github.com/LENGSOKNAO", // full URL; "" hides it
  linkedin: "https://www.linkedin.com/in/sok-nao-1771aa2b0/", // full URL; "" hides it
};

export const hero = {
  // the figure stands between these two
  title: ["Hi, I'm", "Soknao"],
  text: "I build websites, APIs and mobile apps.",
  quiet: "Next.js, Laravel, React Native and Flutter.",
  description: "Full stack developer in Phnom Penh. I build websites, APIs and mobile apps with React, Next.js, Laravel, React Native and Flutter.",
};

export const about = {
  title: ["Learning fast.", "Shipping real websites."],
  text: "I'm a Software Developer at Eze 1.1 Company, working across websites, backend systems and mobile apps. Before that, I was a Game Developer Intern at BB INNOTEK.",
};

// [id, name, text]
export const services = [
  ["web", "Web apps", "Responsive sites and apps with React, Next.js and Tailwind CSS."],
  ["backend", "Backend & APIs", "REST APIs with PHP and Laravel, backed by MySQL and PostgreSQL."],
  ["mobile", "Mobile apps", "Cross-platform apps with React Native and Flutter."],
];

// One entry per project; each title line is one row. "" for url hides the button.
export const projects = [
  {
    title: ["Web", "Developer"],
    url: "",
    text: "A responsive company website that presents Kabal's information, products and business services online.",
    facts: [
      ["Role", "Software Developer"],
      ["Company", "Eze 1.1 Company"],
      ["Built with", "HTML, CSS, JavaScript, REST APIs"],
    ],
    contributions: [
      ["Responsive layouts", "Pages that work smoothly on desktop, tablet and mobile."],
      ["Reusable components", "Shared UI parts and interactive features across the site."],
      ["API integration", "Frontend connected to backend APIs for dynamic content."],
      ["Faster loading", "Images, layout and frontend tuned for speed."],
    ],
  },
  {
    title: ["Dealership", "Admin"],
    url: "",
    text: "An administration platform for managing dealership operations, users and vehicle information.",
    facts: [
      ["Type", "Full-stack web"],
      ["Backend", "Laravel 13, PostgreSQL, Pusher, Spatie Permission, Fortify"],
      ["Frontend", "React 19, TypeScript, Inertia.js 3, Tailwind CSS 4"],
    ],
    contributions: [
      ["Admin dashboard", "One place to run dealership operations."],
      ["Role-based access", "Permissions for users, staff and sellers."],
      ["Vehicle management", "Vehicle information kept in one system."],
      ["People management", "Users, staff and sellers managed together."],
    ],
  },
  {
    title: ["Dealership", "Mobile app"],
    url: "",
    text: "A mobile platform where people explore vehicles and use dealership services.",
    facts: [
      ["Type", "Mobile app"],
      ["Built with", "Flutter, Dart"],
      ["Connected by", "REST API, WebSocket"],
    ],
    contributions: [
      ["Browse and filter", "Find vehicles and save them to a wishlist."],
      ["Test drives", "Request a test drive from the app."],
      ["Financing", "Financing features connected to the backend."],
      ["Real-time chat", "Talk to the dealership inside the app."],
    ],
  },
  {
    title: ["Poker", "Game app"],
    url: "",
    text: "A mobile poker game with 1v1 and tournament play.",
    facts: [
      ["Type", "Mobile game"],
      ["App", "Flutter, Dart"],
      ["Backend", "Laravel, MySQL, REST API"],
    ],
    contributions: [
      ["Game modes", "1v1 matches and tournaments."],
      ["Player actions", "Call, Fold and Raise."],
      ["Balance and chips", "Player balance and chip management."],
      ["Game interface", "Interactive screens connected to backend APIs."],
    ],
  },
];

export const skills = [
  ["Frontend", "HTML5, CSS3, JavaScript, TypeScript, React.js, Next.js, Tailwind CSS, Bootstrap"],
  ["Backend", "PHP, Laravel, Node.js, REST APIs, MySQL, PostgreSQL"],
  ["Mobile", "React Native, Flutter, Dart, Provider, GetX, BLoC"],
  ["Games & .NET", "C#, .NET Core, Unity, Unreal Engine"],
  ["Cloud & tools", "AWS, Docker, Git, GitHub, Postman, VS Code"],
];

export const experience = [
  ["Eze 1.1 Company", "Software Developer, Sep 2026 to present. Websites with Next.js and React, backend systems with Laravel, and mobile apps with React Native."],
  ["BB INNOTEK", "Game Developer Intern, 2 months. Interfaces, gameplay and API integration for a Flutter poker game."],
];

export const background = [
  ["Education", "BSc in Computer Science, Royal University of Phnom Penh, 2022 to 2026"],
  ["Languages", "Khmer, English"],
];
