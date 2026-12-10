/**
 * ELIXIR (إكسير) — Configuration & Offline Fallback Payload
 * First pharmacy club in Bechar, Algeria.
 */

const CMS_API_URL =
  "https://script.google.com/macros/s/AKfycbyo7UeH_Z8QxjBdtkOKpURPS2S2qacTuHNRGKQfgQ73vLL7llpoN7MD05BUEiCoLnDD/exec";

const ELIXIR_CONFIG = {
  cmsApiUrl: CMS_API_URL,
  cacheKey: "elixir_cms_payload_v1",
  langStorageKey: "elixir_lang_v1",
  defaultLocation: {
    lat: 31.64355399060245,
    lon: -2.2316730020038795,
    name_en: "Faculty of Medicine, Tahri Mohamed University, Bechar",
    name_ar: "كلية الطب، جامعة طاهري محمد، بشار"
  },
  palette: {
    forest: "#1B421E",
    emerald: "#1C8A3D",
    orange: "#F37321",
    amber: "#F79E1B",
    navy: "#0B4364",
    paper: "#FFFFFF",
    ink: "#161A17"
  },
  socials: {
    instagram: "https://www.instagram.com/elixirpharma08/",
    telegram: "https://t.me/elixirpharmaclub",
    x: "https://x.com/Elixir_phclub"
  }
};

const FALLBACK_CMS_DATA = {
  updatedAt: "2026-10-01T09:00:00.000Z",
  settings: {
    recruitment_open: "false",
    join_form_url: "https://t.me/elixirpharmaclub",
    featured_telegram_post: "",
    club_tagline_en:
      "Uniting pharmacy and medical students in Bechar through scientific workshops, community health outreach, and collaborative student research.",
    club_tagline_ar:
      "نجمع طلبة الصيدلة والطب في بشار عبر الورشات العلمية، المبادرات الصحية التطوعية، والبحث الأكاديمي المشترك."
  },
  events: [
    {
      id: "research-methodology-workshop",
      status: "past",
      title_en: "Research Methodology & Bibliographic Search Workshop",
      title_ar: "ورشة أسس البحث العلمي وطرق البحث البيبليوغرافي",
      date: "2025-12-02",
      location_en: "Faculty of Medicine — Amphitheater N°1, Bechar",
      location_ar: "كلية الطب — المدرج رقم 1، بشار",
      map_url: "https://www.google.com/maps?q=31.643554,-2.231673",
      summary_en:
        "Practical training for pharmacy and medical students on structuring literature reviews, PubMed queries, and academic citations.",
      summary_ar:
        "ورشة تطبيقية لطلبة الصيدلة والطب حول منهجية البحث الأكاديمي، قواعد البيانات الطبية، وتوثيق المراجع العلمية.",
      image_url: "",
      action_url: ""
    },
    {
      id: "opening-day-elixir",
      status: "past",
      title_en: "Elixir Opening Day & Welcome Ceremony",
      title_ar: "اليوم الافتتاحي لنادي إكسير واستقبال الطلبة",
      date: "2025-10-18",
      location_en: "Faculty of Medicine Courtyard, Bechar",
      location_ar: "ساحة كلية الطب، بشار",
      map_url: "https://www.google.com/maps?q=31.643554,-2.231673",
      summary_en:
        "Welcoming the new cohort with interactive pharmacy stations, herbal formulation demos, and club membership badge distribution.",
      summary_ar:
        "استقبال الطلبة الجدد عبر أركان صيدلانية تفاعلية، عروض للتركيبات، وتوزيع بطاقات العضوية الرسمية للنادي.",
      image_url: "",
      action_url: ""
    },
    {
      id: "community-diabetes-awareness",
      status: "past",
      title_en: "Community Health & Medication Counseling Day",
      title_ar: "يوم التوعية الصحية والإرشاد الدوائي",
      date: "2025-05-14",
      location_en: "Bechar City Center Public Square",
      location_ar: "وسط مدينة بشار",
      map_url: "https://www.google.com/maps?q=31.6180,-2.2180",
      summary_en:
        "Student-led public health outreach offering blood pressure checks, medication adherence guidance, and preventive care leaflets.",
      summary_ar:
        "مبادرة ميدانية بقيادة طلبة الصيدلة لتقديم النصائح الدوائية، قياس الضغط، والتوعية بالاستخدام الرشيد للأدوية.",
      image_url: "",
      action_url: ""
    }
  ],
  members: [
    {
      id: "mem-01",
      slug: "feriel-bouchta",
      name_en: "Feriel Bouchta",
      name_ar: "بوشتة فريال",
      category: "founder",
      role_en: "Founding Member",
      role_ar: "عضو مؤسس",
      gender: "f",
      avatar_seed: "feriel-bouchta",
      year: "5th Year Pharmacy"
    },
    {
      id: "mem-02",
      slug: "hiyam-naila-hezzab",
      name_en: "Hiyam Naila Hezzab",
      name_ar: "حزاب هيام نائلة",
      category: "member",
      role_en: "Executive Board",
      role_ar: "عضو المكتب التنفيذي",
      gender: "f",
      avatar_seed: "hiyam-naila-hezzab",
      year: "4th Year Pharmacy"
    },
    {
      id: "mem-03",
      slug: "amine-benali",
      name_en: "Amine Benali",
      name_ar: "أمين بن علي",
      category: "founder",
      role_en: "Co-Founder & Scientific Lead",
      role_ar: "مؤسس مشارك ومسؤول اللجنة العلمية",
      gender: "m",
      avatar_seed: "amine-benali",
      year: "6th Year Pharmacy"
    },
    {
      id: "mem-04",
      slug: "sara-khelifi",
      name_en: "Sara Khelifi",
      name_ar: "سارة خليفي",
      category: "member",
      role_en: "Events & Outreach Lead",
      role_ar: "مسؤولة الفعاليات والتوعية",
      gender: "f",
      avatar_seed: "sara-khelifi",
      year: "4th Year Pharmacy"
    },
    {
      id: "mem-05",
      slug: "youssef-mansouri",
      name_en: "Youssef Mansouri",
      name_ar: "يوسف منصوري",
      category: "member",
      role_en: "Media & Design Coordinator",
      role_ar: "منسق الإعلام والتصميم",
      gender: "m",
      avatar_seed: "youssef-mansouri",
      year: "3rd Year Medicine"
    },
    {
      id: "mem-06",
      slug: "meriem-bouazza",
      name_en: "Meriem Bouazza",
      name_ar: "مريم بوعزة",
      category: "member",
      role_en: "Club Member",
      role_ar: "عضو في النادي",
      gender: "f",
      avatar_seed: "meriem-bouazza",
      year: "3rd Year Pharmacy"
    },
    {
      id: "mem-07",
      slug: "karim-toumi",
      name_en: "Karim Toumi",
      name_ar: "كريم تومي",
      category: "member",
      role_en: "Club Member",
      role_ar: "عضو في النادي",
      gender: "m",
      avatar_seed: "karim-toumi",
      year: "2nd Year Pharmacy"
    },
    {
      id: "mem-08",
      slug: "lina-zerrouki",
      name_en: "Lina Zerrouki",
      name_ar: "لينة زروقي",
      category: "member",
      role_en: "Club Member",
      role_ar: "عضو في النادي",
      gender: "f",
      avatar_seed: "lina-zerrouki",
      year: "2nd Year Medicine"
    }
  ]
};

if (typeof window !== "undefined") {
  window.CMS_API_URL = CMS_API_URL;
  window.ELIXIR_CONFIG = ELIXIR_CONFIG;
  window.FALLBACK_CMS_DATA = FALLBACK_CMS_DATA;
}

if (typeof module === "object" && module.exports) {
  module.exports = {
    CMS_API_URL,
    ELIXIR_CONFIG,
    FALLBACK_CMS_DATA
  };
}
