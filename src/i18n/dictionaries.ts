import type { Locale } from "@/types/database";

export interface Dictionary {
  nav: {
    home: string;
    about: string;
    projects: string;
    activities: string;
    gallery: string;
    videos: string;
    leadership: string;
    members: string;
    transparency: string;
    contact: string;
    volunteerCta: string;
    adminPortal: string;
    assistant: string;
  };
  hero: {
    badge: string;
    headline: string;
    subtext: string;
    primaryCta: string;
    secondaryCta: string;
    verifiedNote: string;
    photoEmptyTitle: string;
    photoEmptyDesc: string;
  };
  stats: {
    sectionTitle: string;
    sectionSubtitle: string;
    totalProjects: string;
    peopleHelped: string;
    totalDonations: string;
    totalExpenditure: string;
    activeVolunteers: string;
    verifiedOnly: string;
    noRecords: string;
  };
  home: {
    aboutEyebrow: string;
    aboutTitle: string;
    readMoreAbout: string;
    featuredProjectsTitle: string;
    featuredProjectsSubtitle: string;
    viewAllProjects: string;
    viewDetails: string;
    recentActivitiesTitle: string;
    recentActivitiesSubtitle: string;
    exploreGallery: string;
    transparencyTitle: string;
    transparencySubtitle: string;
    totalCollected: string;
    totalSpent: string;
    availableBalance: string;
    contributors: string;
    openDashboard: string;
    videoTitle: string;
    videoSubtitle: string;
    viewAllVideos: string;
    volunteerTitle: string;
    volunteerDesc: string;
    volunteerButton: string;
    emptyProjects: string;
    emptyGallery: string;
    emptyVideos: string;
  };
  about: {
    title: string;
    subtitle: string;
    story: string;
    mission: string;
    vision: string;
    values: string;
    whatWeDo: string;
    commitment: string;
    timeline: string;
    timelineEmpty: string;
  };
  transparency: {
    title: string;
    subtitle: string;
    auditNotice: string;
    donationsOverTime: string;
    projectExpenditure: string;
    ledgerTitle: string;
    ledgerSubtitle: string;
    reportsTitle: string;
    downloadPdf: string;
    noTransactions: string;
    donationGuidanceTitle: string;
  };
  volunteer: {
    title: string;
    subtitle: string;
    submitButton: string;
    submitting: string;
    successTitle: string;
    successBody: string;
  };
  chatbot: {
    name: string;
    subtitle: string;
    welcome: string;
    placeholder: string;
    send: string;
    clear: string;
    suggested: string[];
    disclaimer: string;
  };
  footer: {
    description: string;
    quickLinks: string;
    organization: string;
    contact: string;
    developerTitle: string;
    privacy: string;
    terms: string;
    rights: string;
  };
  common: {
    search: string;
    all: string;
    filter: string;
    loading: string;
    noData: string;
    back: string;
    date: string;
    status: string;
    amount: string;
    project: string;
    verified: string;
    unverifiedHidden: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      projects: "Projects",
      activities: "Activities",
      gallery: "Gallery",
      videos: "Videos",
      leadership: "Leadership",
      members: "Members",
      transparency: "Transparency",
      contact: "Contact",
      volunteerCta: "Become a Volunteer",
      adminPortal: "Admin Portal",
      assistant: "AI Assistant",
    },
    hero: {
      badge: "Student-Led Social Welfare Community · Bangladesh",
      headline: "Together We Care. Together We Make a Difference.",
      subtext:
        "ACC Community is a student-led initiative dedicated to helping people, supporting communities, and creating meaningful social impact through collective efforts.",
      primaryCta: "Explore Our Activities",
      secondaryCta: "Become a Volunteer",
      verifiedNote: "Every figure published on this platform is computed directly from verified database records.",
      photoEmptyTitle: "Authentic Community Photography",
      photoEmptyDesc:
        "Approved field photos uploaded by ACC Community administrators will appear here automatically. We never display stock photography as real community work.",
    },
    stats: {
      sectionTitle: "Verified Community Impact",
      sectionSubtitle: "Live figures aggregated exclusively from verified projects, members, and append-only ledger records.",
      totalProjects: "Published Projects",
      peopleHelped: "Verified Beneficiaries",
      totalDonations: "Total Verified Donations",
      totalExpenditure: "Total Verified Expenditure",
      activeVolunteers: "Active Volunteers",
      verifiedOnly: "Verified database figure",
      noRecords: "Awaiting verified records",
    },
    home: {
      aboutEyebrow: "Who We Are",
      aboutTitle: "Built on Student Solidarity and Public Accountability",
      readMoreAbout: "Read Our Full Story",
      featuredProjectsTitle: "Featured Community Projects",
      featuredProjectsSubtitle: "Track every initiative from budget planning to verified field delivery.",
      viewAllProjects: "View All Projects",
      viewDetails: "View Details",
      recentActivitiesTitle: "Recent Field Activities",
      recentActivitiesSubtitle: "Approved photographs capturing student-led outreach with dignity and respect.",
      exploreGallery: "Explore Full Gallery",
      transparencyTitle: "Financial Transparency at a Glance",
      transparencySubtitle:
        "Every Taka collected and spent is recorded in our append-only transaction ledger in Bangladeshi Taka (৳).",
      totalCollected: "Total Collected",
      totalSpent: "Total Spent",
      availableBalance: "Available Balance",
      contributors: "Verified Contributors",
      openDashboard: "Open Financial Dashboard",
      videoTitle: "Community Videos",
      videoSubtitle: "Watch verified field updates and campaign stories hosted on YouTube.",
      viewAllVideos: "Browse All Videos",
      volunteerTitle: "Ready to Serve Your Community?",
      volunteerDesc:
        "Whether you are a student with time to volunteer, skills to share, or a desire to support transparent social welfare, we welcome your application.",
      volunteerButton: "Apply as a Volunteer",
      emptyProjects: "No published projects yet. Projects added and published in the admin panel will appear here.",
      emptyGallery: "No approved gallery photos have been published yet.",
      emptyVideos: "No published YouTube videos are available yet.",
    },
    about: {
      title: "About ACC Community",
      subtitle: "A student-led social welfare and volunteer community in Bangladesh committed to compassion and open accountability.",
      story: "Our Story",
      mission: "Our Mission",
      vision: "Our Vision",
      values: "Core Values",
      whatWeDo: "What We Do",
      commitment: "Our Commitment to Transparency",
      timeline: "Community Timeline",
      timelineEmpty: "Community milestones can be added and updated anytime by authorized administrators in Website Settings.",
    },
    transparency: {
      title: "Financial Transparency Dashboard",
      subtitle: "Real-time verified totals calculated directly from our append-only PostgreSQL transaction ledger (BDT / ৳).",
      auditNotice:
        "All transactions are append-only. Corrections are recorded as explicit adjustment or reversal entries referencing the original transaction ID. Private payment references and unconsented donor identities are never exposed.",
      donationsOverTime: "Donations vs. Expenditure Over Time",
      projectExpenditure: "Project-Wise Expenditure",
      ledgerTitle: "Published Transaction Ledger",
      ledgerSubtitle: "Chronological, auditable record of published community credits, debits, and adjustments.",
      reportsTitle: "Downloadable Financial Reports",
      downloadPdf: "Download PDF Report",
      noTransactions: "No verified public ledger transactions have been recorded yet.",
      donationGuidanceTitle: "Contribution Guidance",
    },
    volunteer: {
      title: "Become a Volunteer",
      subtitle: "Join a student-led community making measurable, transparent social impact across Bangladesh.",
      submitButton: "Submit Volunteer Application",
      submitting: "Submitting application...",
      successTitle: "Application Received",
      successBody:
        "Thank you for applying to ACC Community. Your application has been saved securely and will be reviewed by our General Secretary and leadership team.",
    },
    chatbot: {
      name: "ACC AI Assistant",
      subtitle: "Grounded in verified community records",
      welcome:
        "Hello! I am the ACC AI Assistant. Ask me about ACC Community's mission, published projects, verified financial totals, leadership, or how to volunteer.",
      placeholder: "Ask about projects, finances, or volunteering...",
      send: "Send",
      clear: "Clear chat",
      suggested: [
        "What is ACC Community's mission?",
        "Show the latest verified financial summary",
        "What projects are currently published?",
        "How can I become a volunteer?",
      ],
      disclaimer: "Answers strictly use published ACC Community records. Private member and donor details are never accessed.",
    },
    footer: {
      description:
        "A student-led social welfare and volunteer community in Bangladesh dedicated to helping disadvantaged families with radical financial transparency.",
      quickLinks: "Explore",
      organization: "Community",
      contact: "Contact",
      developerTitle: "Platform Crafted By",
      privacy: "Privacy Policy",
      terms: "Terms & Conditions",
      rights: "All rights reserved.",
    },
    common: {
      search: "Search",
      all: "All",
      filter: "Filter",
      loading: "Loading...",
      noData: "No verified records available yet.",
      back: "Back",
      date: "Date",
      status: "Status",
      amount: "Amount (BDT)",
      project: "Project",
      verified: "Verified",
      unverifiedHidden: "Pending verification",
    },
  },
  bn: {
    nav: {
      home: "হোম",
      about: "আমাদের সম্পর্কে",
      projects: "প্রকল্পসমূহ",
      activities: "কার্যক্রম",
      gallery: "গ্যালারি",
      videos: "ভিডিও",
      leadership: "নেতৃত্ব",
      members: "সদস্যবৃন্দ",
      transparency: "আর্থিক স্বচ্ছতা",
      contact: "যোগাযোগ",
      volunteerCta: "স্বেচ্ছাসেবক হোন",
      adminPortal: "অ্যাডমিন প্যানেল",
      assistant: "এআই সহায়ক",
    },
    hero: {
      badge: "শিক্ষার্থী-নেতৃত্বাধীন সমাজকল্যাণমূলক কমিউনিটি · বাংলাদেশ",
      headline: "একসাথে যত্ন নিই। একসাথে পরিবর্তন গড়ি।",
      subtext:
        "এসিসি কমিউনিটি একটি শিক্ষার্থী-নেতৃত্বাধীন উদ্যোগ, যা সম্মিলিত প্রচেষ্টার মাধ্যমে মানুষের পাশে দাঁড়ানো, সমাজকে সহায়তা করা এবং অর্থবহ সামাজিক প্রভাব তৈরিতে নিবেদিত।",
      primaryCta: "আমাদের কার্যক্রম দেখুন",
      secondaryCta: "স্বেচ্ছাসেবক হোন",
      verifiedNote: "এই প্ল্যাটফর্মে প্রকাশিত প্রতিটি পরিসংখ্যান সরাসরি যাচাইকৃত ডাটাবেস রেকর্ড থেকে গণনা করা হয়।",
      photoEmptyTitle: "প্রকৃত কমিউনিটি আলোকচিত্র",
      photoEmptyDesc:
        "এসিসি কমিউনিটির অ্যাডমিনদের অনুমোদিত প্রকৃত কার্যক্রমের ছবি এখানে স্বয়ংক্রিয়ভাবে প্রদর্শিত হবে। আমরা কখনো স্টক ছবিকে প্রকৃত কার্যক্রম হিসেবে দেখাই না।",
    },
    stats: {
      sectionTitle: "যাচাইকৃত সামাজিক প্রভাব",
      sectionSubtitle: "শুধুমাত্র যাচাইকৃত প্রকল্প, সদস্য এবং অপরিবর্তনীয় আর্থিক খতিয়ান থেকে প্রাপ্ত তথ্য।",
      totalProjects: "প্রকাশিত প্রকল্প",
      peopleHelped: "যাচাইকৃত উপকারভোগী",
      totalDonations: "মোট যাচাইকৃত অনুদান",
      totalExpenditure: "মোট যাচাইকৃত ব্যয়",
      activeVolunteers: "সক্রিয় স্বেচ্ছাসেবক",
      verifiedOnly: "যাচাইকৃত ডাটাবেস তথ্য",
      noRecords: "যাচাইকৃত তথ্যের অপেক্ষায়",
    },
    home: {
      aboutEyebrow: "আমরা কারা",
      aboutTitle: "শিক্ষার্থীদের সংহতি ও স্বচ্ছ জবাবদিহিতার ভিত্তি",
      readMoreAbout: "বিস্তারিত জানুন",
      featuredProjectsTitle: "উল্লেখযোগ্য প্রকল্পসমূহ",
      featuredProjectsSubtitle: "বাজেট পরিকল্পনা থেকে মাঠপর্যায়ে বাস্তবায়ন পর্যন্ত প্রতিটি প্রকল্প দেখুন।",
      viewAllProjects: "সকল প্রকল্প দেখুন",
      viewDetails: "বিস্তারিত দেখুন",
      recentActivitiesTitle: "সাম্প্রতিক কার্যক্রম",
      recentActivitiesSubtitle: "মানুষের মর্যাদা অক্ষুণ্ণ রেখে ধারণ করা আমাদের অনুমোদিত আলোকচিত্র।",
      exploreGallery: "সম্পূর্ণ গ্যালারি দেখুন",
      transparencyTitle: "একনজরে আর্থিক স্বচ্ছতা",
      transparencySubtitle:
        "সংগৃহীত ও ব্যয়কৃত প্রতিটি টাকা আমাদের অপরিবর্তনীয় খতিয়ানে বাংলাদেশি টাকায় (৳) নথিভুক্ত থাকে।",
      totalCollected: "মোট সংগ্রহ",
      totalSpent: "মোট ব্যয়",
      availableBalance: "বর্তমান স্থিতি",
      contributors: "যাচাইকৃত দাতা",
      openDashboard: "সম্পূর্ণ আর্থিক ড্যাশবোর্ড",
      videoTitle: "কমিউনিটি ভিডিও",
      videoSubtitle: "ইউটিউবে প্রকাশিত আমাদের কার্যক্রমের ভিডিও ও প্রামাণ্যচিত্র দেখুন।",
      viewAllVideos: "সকল ভিডিও দেখুন",
      volunteerTitle: "সমাজের সেবায় যুক্ত হতে প্রস্তুত?",
      volunteerDesc:
        "আপনি যদি একজন শিক্ষার্থী বা শুভাকাঙ্ক্ষী হন এবং স্বচ্ছ সমাজকল্যাণমূলক কাজে যুক্ত হতে চান, তবে আজই আবেদন করুন।",
      volunteerButton: "স্বেচ্ছাসেবক হিসেবে আবেদন করুন",
      emptyProjects: "এখনো কোনো প্রকাশিত প্রকল্প নেই। অ্যাডমিন প্যানেল থেকে প্রকল্প প্রকাশ করলে এখানে দেখা যাবে।",
      emptyGallery: "এখনো কোনো অনুমোদিত গ্যালারি ছবি প্রকাশিত হয়নি।",
      emptyVideos: "এখনো কোনো প্রকাশিত ইউটিউব ভিডিও যুক্ত করা হয়নি।",
    },
    about: {
      title: "এসিসি কমিউনিটি সম্পর্কে",
      subtitle: "মানবিকতা ও সম্পূর্ণ আর্থিক স্বচ্ছতায় নিবেদিত বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন স্বেচ্ছাসেবী সংগঠন।",
      story: "আমাদের গল্প",
      mission: "আমাদের লক্ষ্য",
      vision: "আমাদের দৃষ্টিভঙ্গি",
      values: "মূল মূল্যবোধ",
      whatWeDo: "আমরা যা করি",
      commitment: "স্বচ্ছতার প্রতি আমাদের অঙ্গীকার",
      timeline: "কমিউনিটি সময়রেখা",
      timelineEmpty: "অ্যাডমিন প্যানেলের ওয়েবসাইট সেটিংস থেকে সংগঠনের মাইলফলক যুক্ত করা যাবে।",
    },
    transparency: {
      title: "আর্থিক স্বচ্ছতা ড্যাশবোর্ড",
      subtitle: "অপরিবর্তনীয় খতিয়ান থেকে সরাসরি গণনাকৃত যাচাইকৃত আর্থিক বিবরণী (টাকা / ৳)।",
      auditNotice:
        "সকল লেনদেন অপরিবর্তনীয়। কোনো সংশোধনের প্রয়োজন হলে মূল লেনদেন আইডি উল্লেখ করে সমন্বয় বা রিভার্সাল এন্ট্রি যুক্ত করা হয়। ব্যক্তিগত পেমেন্ট রেফারেন্স বা অনুমতিবিহীন দাতার পরিচয় কখনো প্রকাশ করা হয় না।",
      donationsOverTime: "সময়ভিত্তিক অনুদান বনাম ব্যয়",
      projectExpenditure: "প্রকল্পভিত্তিক ব্যয়",
      ledgerTitle: "প্রকাশিত লেনদেন খতিয়ান",
      ledgerSubtitle: "প্রকাশিত অনুদান, ব্যয় এবং সমন্বয়ের কালানুক্রমিক ও নিরীক্ষাযোগ্য তালিকা।",
      reportsTitle: "ডাউনলোডযোগ্য আর্থিক প্রতিবেদন",
      downloadPdf: "পিডিএফ প্রতিবেদন ডাউনলোড",
      noTransactions: "এখনো কোনো যাচাইকৃত প্রকাশিত লেনদেন নথিভুক্ত হয়নি।",
      donationGuidanceTitle: "অনুদান প্রদানের নির্দেশনা",
    },
    volunteer: {
      title: "স্বেচ্ছাসেবক হিসেবে যুক্ত হোন",
      subtitle: "স্বচ্ছ ও মানবিক সমাজকল্যাণমূলক কার্যক্রমে অংশ নিতে আমাদের শিক্ষার্থী কমিউনিটিতে যোগ দিন।",
      submitButton: "আবেদন জমা দিন",
      submitting: "আবেদন জমা হচ্ছে...",
      successTitle: "আবেদন গৃহীত হয়েছে",
      successBody:
        "এসিসি কমিউনিটিতে আবেদন করার জন্য ধন্যবাদ। আপনার আবেদন নিরাপদে সংরক্ষিত হয়েছে এবং সাধারণ সম্পাদক ও নেতৃত্ব পর্ষদ এটি পর্যালোচনা করবেন।",
    },
    chatbot: {
      name: "এসিসি এআই সহায়ক",
      subtitle: "যাচাইকৃত কমিউনিটি তথ্যের ভিত্তিতে উত্তর প্রদানকারী",
      welcome:
        "স্বাগতম! আমি এসিসি এআই সহায়ক। এসিসি কমিউনিটির লক্ষ্য, প্রকাশিত প্রকল্প, যাচাইকৃত আর্থিক তথ্য, নেতৃত্ব বা স্বেচ্ছাসেবক হওয়ার নিয়ম সম্পর্কে আমাকে জিজ্ঞাসা করুন।",
      placeholder: "প্রকল্প, আর্থিক তথ্য বা স্বেচ্ছাসেবক হওয়া সম্পর্কে লিখুন...",
      send: "পাঠান",
      clear: "চ্যাট মুছুন",
      suggested: [
        "এসিসি কমিউনিটির লক্ষ্য কী?",
        "সর্বশেষ যাচাইকৃত আর্থিক বিবরণী দেখাও",
        "বর্তমানে কোন কোন প্রকল্প প্রকাশিত আছে?",
        "কীভাবে স্বেচ্ছাসেবক হিসেবে যুক্ত হওয়া যাবে?",
      ],
      disclaimer: "উত্তরসমূহ শুধুমাত্র প্রকাশিত ও যাচাইকৃত রেকর্ডের উপর ভিত্তি করে তৈরি। ব্যক্তিগত তথ্য কখনো শেয়ার করা হয় না।",
    },
    footer: {
      description:
        "সম্পূর্ণ আর্থিক স্বচ্ছতা ও মানবিক দায়বদ্ধতার সাথে অসহায় পরিবারের পাশে দাঁড়ানো বাংলাদেশের একটি শিক্ষার্থী-নেতৃত্বাধীন স্বেচ্ছাসেবী কমিউনিটি।",
      quickLinks: "নেভিগেশন",
      organization: "কমিউনিটি",
      contact: "যোগাযোগ",
      developerTitle: "প্ল্যাটফর্ম নির্মাতা",
      privacy: "গোপনীয়তা নীতি",
      terms: "শর্তাবলি",
      rights: "সর্বস্বত্ব সংরক্ষিত।",
    },
    common: {
      search: "অনুসন্ধান",
      all: "সকল",
      filter: "ফিল্টার",
      loading: "লোড হচ্ছে...",
      noData: "এখনো কোনো যাচাইকৃত তথ্য নেই।",
      back: "ফিরে যান",
      date: "তারিখ",
      status: "অবস্থা",
      amount: "পরিমাণ (৳)",
      project: "প্রকল্প",
      verified: "যাচাইকৃত",
      unverifiedHidden: "যাচাইয়ের অপেক্ষায়",
    },
  },
};
