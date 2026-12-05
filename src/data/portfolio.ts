export type CategoryColor =
  | "blue"
  | "coral"
  | "acid"
  | "lavender"
  | "yellow"
  | "pink"
  | "career"
  | "mint"
  | "orange"
  | "tan"
  | "rose"
  | "cyan"
  | "magenta";

export type IconName =
  | "layout"
  | "server"
  | "code"
  | "palette"
  | "terminal"
  | "bolt"
  | "shield"
  | "briefcase"
  | "mail"
  | "github"
  | "linkedin"
  | "file"
  | "cpu"
  | "graduation";

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  categoryId: string;
  title: string;
  meta: string;
  summary: string;
  stack: string[];
  liveUrl: string;
  repoUrl: string;
  metrics: ProjectMetric[];
  details: string;
  highlights: string[];
}

export interface CategoryItem {
  id: string;
  num: string;
  title: string;
  subtitle: string;
  cat: CategoryColor;
  icon: IconName;
}

export interface QuickActionItem {
  id: string;
  title: string;
  cat: CategoryColor;
  icon: IconName;
  target: string;
}

export interface SkillGroup {
  title: string;
  cat: CategoryColor;
  badge: string;
  items: string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  cat: CategoryColor;
  summary: string;
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
  cat: CategoryColor;
  details: string;
}

export interface PortfolioData {
  siteUrl: string;
  profile: {
    brand: string;
    name: string;
    role: string;
    eyebrow: string;
    statusBadge: string;
    availabilityPill: string;
    headlineLine1: string;
    headlineHighlight: string;
    lead: string;
    email: string;
    phone: string;
    github: string;
    linkedin: string;
    resumeFile: string;
    resumeFileName: string;
    location: string;
    tagline: string;
    stats: { label: string; value: string }[];
  };
  heroCard: {
    kicker: string;
    pill: string;
    title: string;
    description: string;
    stackFilters: string[];
    ctaLabel: string;
    ctaHint: string;
  };
  quickActions: QuickActionItem[];
  categories: CategoryItem[];
  projects: ProjectItem[];
  skills: SkillGroup[];
  experience: ExperienceItem[];
  education: EducationItem[];
  about: {
    title: string;
    paragraphs: string[];
    highlights: { label: string; text: string }[];
  };
  workflow: { num: string; title: string; text: string }[];
  faqs: { q: string; a: string }[];
}

export const PORTFOLIO_DATA: PortfolioData = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://saad.dev",
  profile: {
    brand: "SAAD.DEV",
    name: "Mohammed Saad Hodekar",
    role: "Embedded Systems & Full-Stack Engineer",
    eyebrow: "MOHAMMED SAAD HODEKAR · EMBEDDED & SOFTWARE",
    statusBadge: "OPEN TO ROLES",
    availabilityPill: "OPEN TO RELOCATION",
    headlineLine1: "EMBEDDED SYSTEMS.",
    headlineHighlight: "HARDWARE TO WEB UI.",
    lead: "Electronics & Telecommunication Engineering graduate pursuing the PG Diploma in Embedded System Design (PG-DESD) at CDAC Bangalore. Hands-on with STM32, ESP32, Arduino, Embedded C, Linux system programming, and full-stack web dashboards for system monitoring.",
    email: "hdkrsaad@gmail.com",
    phone: "+91 82620 25812",
    github: "https://github.com/Magneto008",
    linkedin: "https://www.linkedin.com/in/mohammed-saad-hodekar-383617357/",
    resumeFile: "/assets/Mohammed_Saad_Hodekar_Embedded_Systems_Engineer_Resume.pdf",
    resumeFileName: "Mohammed_Saad_Hodekar_Embedded_Systems_Engineer_Resume.pdf",
    location: "Bengaluru, India · Open to Relocation",
    tagline: "Microcontrollers · Embedded C · Linux · Full-Stack Web",
    stats: [
      { label: "PROGRAM", value: "PG-DESD" },
      { label: "INTERNSHIP", value: "DIGIKLUG" },
      { label: "GITHUB", value: "Magneto008" }
    ]
  },

  heroCard: {
    kicker: "INTERACTIVE TOOLKIT",
    pill: "CDAC BANGALORE",
    title: "Filter stack & inspect resume",
    description: "Click any technology below to filter matching projects across hardware, firmware, and web.",
    stackFilters: [
      "Embedded C",
      "STM32",
      "ESP32",
      "Arduino",
      "Linux",
      "C++",
      "TypeScript",
      "PostgreSQL"
    ],
    ctaLabel: "View Resume / CV",
    ctaHint: "Or press Ctrl+K to jump anywhere"
  },

  quickActions: [
    { id: "q-embedded", title: "Embedded Projects", cat: "blue", icon: "cpu", target: "#cat-embedded" },
    { id: "q-software", title: "Software & APIs", cat: "coral", icon: "server", target: "#cat-software" },
    { id: "q-skills", title: "Technical Skills", cat: "orange", icon: "bolt", target: "#skills" },
    { id: "q-exp", title: "Experience", cat: "mint", icon: "briefcase", target: "#experience" },
    { id: "q-edu", title: "Education & PG-DESD", cat: "career", icon: "graduation", target: "#education" },
    { id: "q-about", title: "Engineering Focus", cat: "acid", icon: "shield", target: "#about" },
    { id: "q-faq", title: "Common Questions", cat: "lavender", icon: "terminal", target: "#faq" },
    { id: "q-contact", title: "Contact & Links", cat: "cyan", icon: "mail", target: "#contact" }
  ],

  categories: [
    {
      id: "embedded",
      num: "01",
      title: "Embedded & Hardware Projects",
      subtitle: "Microcontroller firmware, motor control, wireless communication, and local web interfaces.",
      cat: "blue",
      icon: "cpu"
    },
    {
      id: "software",
      num: "02",
      title: "Software, APIs & Systems",
      subtitle: "Full-stack backend APIs, PostgreSQL schemas, and C/Linux systems fundamentals.",
      cat: "coral",
      icon: "server"
    }
  ],

  projects: [
    {
      id: "proj-led-display",
      slug: "web-based-led-scrolling-message-display",
      categoryId: "embedded",
      title: "Web-Based LED Scrolling Message Display",
      meta: "B.E. DEGREE PROJECT · RATNAGIRI",
      summary: "Smart wireless LED matrix display powered by an ESP32 microcontroller with a local Wi-Fi web interface for live message updates.",
      stack: ["ESP32", "C++", "Embedded C", "Wi-Fi", "Web UI"],
      liveUrl: "https://github.com/Magneto008",
      repoUrl: "https://github.com/Magneto008",
      metrics: [
        { label: "PLATFORM", value: "ESP32" },
        { label: "FIRMWARE", value: "C++ / RT" },
        { label: "CONTROL", value: "Local Wi-Fi UI" }
      ],
      details: "Engineered a smart wireless LED matrix display system using an ESP32 microcontroller to show real-time campus announcements. Programmed low-latency C++ firmware for real-time message reception, data validation, and display refresh optimization, paired with an accessible Wi-Fi-hosted web interface to update messages dynamically without restarting the device.",
      highlights: [
        "ESP32 wireless LED matrix display controller for live campus messaging",
        "Low-latency C++ firmware handling reception, validation, and display refresh optimization",
        "Local Wi-Fi web dashboard enabling dynamic message updates without rebooting"
      ]
    },
    {
      id: "proj-rc-car",
      slug: "bluetooth-based-rc-car",
      categoryId: "embedded",
      title: "Bluetooth-Based RC Car",
      meta: "DIPLOMA PROJECT · RATNAGIRI",
      summary: "Wireless remote-controlled vehicle built with Arduino, HC-05 Bluetooth, and an L293D dual H-bridge motor driver IC.",
      stack: ["Arduino", "Embedded C", "Bluetooth", "Motor Drivers", "GPIO"],
      liveUrl: "https://github.com/Magneto008",
      repoUrl: "https://github.com/Magneto008",
      metrics: [
        { label: "MCU", value: "Arduino" },
        { label: "WIRELESS", value: "HC-05 BT" },
        { label: "DRIVER", value: "L293D H-Bridge" }
      ],
      details: "Designed and built a wireless remote-controlled vehicle using an Arduino microcontroller, HC-05 Bluetooth module, and L293D dual H-bridge motor driver IC. Wrote firmware to decode wireless Bluetooth commands for directional movement and motor speed control, and interfaced DC motors with power regulation circuitry on the chassis for low-latency control.",
      highlights: [
        "Arduino + HC-05 Bluetooth + L293D dual H-bridge motor driver hardware integration",
        "Deterministic firmware decoding directional and speed control commands",
        "DC motor interfacing and chassis power regulation for responsive wireless control"
      ]
    },
    {
      id: "proj-digiklug",
      slug: "rest-api-and-telemetry-platform",
      categoryId: "software",
      title: "REST API & Telemetry Platform",
      meta: "DIGIKLUG SOLUTIONS · INTERNSHIP",
      summary: "RESTful API endpoints, role-based access control (RBAC), PostgreSQL schemas, and responsive frontend data workflows.",
      stack: ["TypeScript", "JavaScript", "PostgreSQL", "REST APIs", "RBAC"],
      liveUrl: "https://github.com/Magneto008",
      repoUrl: "https://github.com/Magneto008",
      metrics: [
        { label: "ROLE", value: "SWE Intern" },
        { label: "DATABASE", value: "PostgreSQL" },
        { label: "DURATION", value: "Dec 25 – Feb 26" }
      ],
      details: "During my Software Development Internship at Digiklug Solutions (Dec 2025 – Feb 2026, Remote), I developed RESTful API endpoints, role-based access control, and structured PostgreSQL database schemas—applying backend data-handling skills relevant to IoT and telemetry platforms—while building responsive frontend interfaces and optimizing client-server data fetching.",
      highlights: [
        "Designed and implemented RESTful APIs with role-based access control (RBAC)",
        "Modeled structured PostgreSQL schemas tailored for reliable data handling",
        "Built responsive frontend interfaces and optimized client-server data fetching"
      ]
    },
    {
      id: "proj-linux-dsa",
      slug: "embedded-c-linux-and-dsa-foundations",
      categoryId: "software",
      title: "Embedded C, Linux & DSA Foundations",
      meta: "SYSTEMS & ALGORITHMS",
      summary: "Core C implementations of data structures, sorting algorithms, and Linux IPC, multithreading, and file I/O concepts.",
      stack: ["C", "Embedded C", "Linux", "GCC", "GDB", "STM32"],
      liveUrl: "https://github.com/Magneto008",
      repoUrl: "https://github.com/Magneto008",
      metrics: [
        { label: "LANGUAGE", value: "C / C++" },
        { label: "OS", value: "Linux (Ubuntu)" },
        { label: "TOOLCHAIN", value: "GCC / GDB" }
      ],
      details: "Built a strong systems foundation in C and Linux covering linked lists, stacks, queues, and sorting algorithms alongside Operating Systems concepts including multithreading, Inter-Process Communication (IPC), system calls, file I/O, and microcontroller driver development with STM32CubeIDE and STM32CubeMX.",
      highlights: [
        "Data structures & sorting algorithms implemented cleanly in C",
        "Linux system programming: multithreading, IPC, system calls, and file I/O",
        "Embedded driver development workflow with STM32CubeIDE, STM32CubeMX, GCC, and GDB"
      ]
    }
  ],

  skills: [
    {
      title: "Microcontrollers & Platforms",
      cat: "blue",
      badge: "HARDWARE",
      items: [
        "STM32",
        "ESP32",
        "Arduino",
        "Microcontroller Architecture",
        "Hardware Interfacing",
        "Motor Drivers",
        "Sensors",
        "ADC & Timers",
        "GPIO"
      ]
    },
    {
      title: "Programming & Firmware",
      cat: "coral",
      badge: "CODE",
      items: [
        "Embedded C",
        "C",
        "C++",
        "Embedded Drivers",
        "Data Structures & Algorithms (DSA)",
        "Shell Scripting",
        "JavaScript",
        "TypeScript"
      ]
    },
    {
      title: "Operating Systems & Protocols",
      cat: "acid",
      badge: "OS & COMMS",
      items: [
        "Linux",
        "Multithreading",
        "Inter-Process Communication (IPC)",
        "System Calls & File I/O",
        "RTOS Fundamentals",
        "UART / SPI / I2C",
        "Bluetooth & Wi-Fi",
        "TCP/IP & REST APIs"
      ]
    },
    {
      title: "Tools & Environments",
      cat: "pink",
      badge: "TOOLCHAIN",
      items: [
        "STM32CubeIDE",
        "STM32CubeMX",
        "Arduino IDE",
        "GCC & GDB",
        "Linux (Ubuntu) CLI",
        "PostgreSQL",
        "Git & GitHub"
      ]
    }
  ],

  experience: [
    {
      role: "Software Development Intern",
      company: "Digiklug Solutions · Remote",
      period: "DEC 2025 — FEB 2026",
      cat: "mint",
      summary: "Developed RESTful API endpoints, role-based access control (RBAC), and structured PostgreSQL database schemas, applying software engineering and backend data-handling skills relevant to IoT and telemetry platforms. Built responsive frontend interfaces and optimized client-server data fetching workflows."
    }
  ],

  education: [
    {
      degree: "PG Diploma in Embedded System Design (PG-DESD)",
      school: "CDAC, Bangalore",
      period: "AUG 2026 — PRESENT",
      cat: "yellow",
      details: "Focused on microcontroller architectures, Embedded C, Linux system programming, RTOS fundamentals, and embedded driver development."
    },
    {
      degree: "B.E. in Electronics & Telecommunication Engineering",
      school: "Finolex Academy of Management and Technology, Ratnagiri",
      period: "2022 — 2025",
      cat: "blue",
      details: "Completed degree project on a Web-Based LED Scrolling Message Display using ESP32, C++ firmware, and a local Wi-Fi web UI."
    },
    {
      degree: "Diploma in Digital Electronics",
      school: "Government Polytechnic, Ratnagiri",
      period: "2019 — 2022",
      cat: "lavender",
      details: "Built foundational electronics and microcontroller skills, culminating in a Bluetooth-based RC Car using Arduino and L293D motor drivers."
    }
  ],

  about: {
    title: "Bridging embedded hardware and modern web interfaces",
    paragraphs: [
      "I am an Electronics & Telecommunication Engineering graduate currently pursuing the PG Diploma in Embedded System Design (PG-DESD) at CDAC Bangalore. My focus sits at the intersection of low-level microcontroller firmware and practical software interfaces.",
      "From writing low-latency C/C++ firmware on STM32, ESP32, and Arduino to designing REST APIs, PostgreSQL schemas, and monitoring dashboards, I enjoy solving real-world hardware-software problems end to end."
    ],
    highlights: [
      { label: "Hardware-level craft", text: "STM32, ESP32, Arduino, GPIO, ADC, timers, motor drivers, and sensor interfacing." },
      { label: "Systems & OS depth", text: "Embedded C/C++, Linux IPC, multithreading, system calls, and RTOS fundamentals." },
      { label: "Communication protocols", text: "UART, SPI, I2C, Bluetooth, Wi-Fi, TCP/IP, and RESTful APIs." },
      { label: "Full-stack telemetry", text: "Experience building PostgreSQL schemas, RBAC APIs, and responsive web dashboards." }
    ]
  },

  workflow: [
    {
      num: "01",
      title: "Interface & Protocol",
      text: "Define pin mappings, sensor/driver interfaces, and serial or network protocols (UART, SPI, I2C, Wi-Fi, Bluetooth)."
    },
    {
      num: "02",
      title: "Firmware & Logic",
      text: "Write deterministic Embedded C/C++ firmware or Linux system services with clean data validation and error handling."
    },
    {
      num: "03",
      title: "Dashboard & Verify",
      text: "Connect hardware to responsive web UIs or REST backends, then test timing, reliability, and edge cases with GDB & hardware benches."
    }
  ],

  faqs: [
    {
      q: "What roles are you currently targeting?",
      a: "I am seeking Embedded Systems Engineer or Firmware Engineer roles (as well as hybrid IoT / hardware-software engineering roles) where I can apply Embedded C, STM32/ESP32, Linux, and web monitoring skills."
    },
    {
      q: "Where are you based and are you open to relocation?",
      a: "I am currently based in Bengaluru, India (pursuing PG-DESD at CDAC Bangalore) and am open to relocation for Embedded Systems / Firmware opportunities."
    },
    {
      q: "What is your core embedded & software stack?",
      a: "Embedded C, C, C++, STM32, ESP32, Arduino, Linux (IPC, multithreading, file I/O), UART/SPI/I2C, alongside JavaScript/TypeScript, REST APIs, and PostgreSQL for dashboards and telemetry."
    },
    {
      q: "Where can I inspect your code and projects?",
      a: "My project code and documentation are actively maintained on GitHub at github.com/Magneto008, and you can inspect full project case studies right here or download my CV via Ctrl+O."
    }
  ]
};

export function getCategoryById(catId: string): CategoryItem {
  return PORTFOLIO_DATA.categories.find((c) => c.id === catId) ?? PORTFOLIO_DATA.categories[0];
}

export function getProjectBySlug(slug: string): ProjectItem | undefined {
  return PORTFOLIO_DATA.projects.find((p) => p.slug === slug);
}
