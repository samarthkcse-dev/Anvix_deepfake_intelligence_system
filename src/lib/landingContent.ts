import type { AppLanguage } from '../context/LanguageContext'

export interface LandingCopy {
  nav: {
    overview: string
    globalProblem: string
    capabilities: string
    howItWorks: string
    preview: string
    useCases: string
    responsibleAi: string
    faq: string
    analyzeMedia: string
  }
  hero: {
    badge: string
    titleLine1: string
    titleHighlight: string
    subtitle: string
    primaryCta: string
    secondaryCta: string
    quotaNote: string
    trustPills: string[]
    scanCardBadge: string
    scanCardTitle: string
    scanCardSubtitle: string
  }
  globalProblem: {
    eyebrow: string
    title: string
    subtitle: string
    stats: Array<{
      value: string
      label: string
      detail: string
    }>
    visual1Badge: string
    visual1Title: string
    visual1Caption: string
    visual2Badge: string
    visual2Title: string
    visual2Caption: string
    impactPoints: Array<{
      title: string
      description: string
    }>
  }
  capabilities: {
    eyebrow: string
    title: string
    subtitle: string
    items: Array<{
      code: string
      title: string
      summary: string
      specs: string[]
    }>
  }
  howItWorks: {
    eyebrow: string
    title: string
    subtitle: string
    steps: Array<{
      step: string
      title: string
      description: string
    }>
  }
  preview: {
    eyebrow: string
    title: string
    subtitle: string
    sampleTabs: Array<{
      id: string
      tabLabel: string
      verdictLabel: string
      summary: string
    }>
  }
  useCases: {
    eyebrow: string
    title: string
    subtitle: string
    items: Array<{
      title: string
      audience: string
      description: string
    }>
  }
  responsibleAi: {
    eyebrow: string
    title: string
    subtitle: string
    pillars: Array<{
      title: string
      description: string
    }>
  }
  faq: {
    eyebrow: string
    title: string
    items: Array<{
      question: string
      answer: string
    }>
  }
  ctaBanner: {
    title: string
    subtitle: string
    primaryBtn: string
    secondaryBtn: string
  }
}

export const landingContent: Record<AppLanguage, LandingCopy> = {
  en: {
    nav: {
      overview: 'Overview',
      globalProblem: 'Global Crisis',
      capabilities: 'Capabilities',
      howItWorks: 'How It Works',
      preview: 'Analysis Preview',
      useCases: 'Use Cases',
      responsibleAi: 'Responsible AI',
      faq: 'FAQ',
      analyzeMedia: 'Analyze Media',
    },
    hero: {
      badge: 'AI-Powered Digital Forensics & Deepfake Detection',
      titleLine1: 'See Beyond',
      titleHighlight: 'What Looks Real.',
      subtitle:
        'ANVIX is a digital media verification platform built to inspect suspicious images and videos for synthetic manipulation. Combining cryptographic SHA-256 fingerprinting, video frame sampling, and SigLIP2 deep learning with Gradient XAI heatmaps, ANVIX delivers transparent forensic findings for analysts, journalists, and everyday users.',
      primaryCta: 'Analyze Media Free',
      secondaryCta: 'Explore Global Crisis',
      quotaNote: '10 free image or video checks every month · Resets automatically on the 1st',
      trustPills: ['SHA-256 Integrity', 'SigLIP2 + Gradient XAI', '10 Free Checks / Month'],
      scanCardBadge: 'LIVE FORENSIC ENGINE · SIGLIP2',
      scanCardTitle: 'Pixel & Facial Manipulation Inspection',
      scanCardSubtitle: 'Gradient Attribution + 4×4 Occlusion Sensitivity',
    },
    globalProblem: {
      eyebrow: 'The Global Deepfake Crisis',
      title: 'Synthetic Media Is Scaling Faster Than Human Trust',
      subtitle:
        'Hyper-realistic AI face swaps, voice cloning, and synthetic imagery now circulate across social media, financial channels, and newsrooms worldwide—making visual verification a critical global need.',
      stats: [
        {
          value: '10×',
          label: 'Surge in Deepfake Fraud',
          detail: 'Global identity impersonation and synthetic media scams have multiplied across banking, hiring, and social platforms.',
        },
        {
          value: '500K+',
          label: 'Synthetic Clips Shared Daily',
          detail: 'AI-generated images and altered videos spread rapidly across borders before fact-checkers can respond.',
        },
        {
          value: '78%',
          label: 'Human Misidentification Rate',
          detail: 'Without forensic tools, most viewers cannot reliably distinguish modern AI-generated faces from real photographs.',
        },
      ],
      visual1Badge: 'REAL VS. SYNTHETIC',
      visual1Title: 'Subtle Facial Artifacts Invisible to the Naked Eye',
      visual1Caption:
        'Modern generators produce convincing skin texture and lighting while leaving microscopic boundary, blending, and patch-level anomalies detected by SigLIP2.',
      visual2Badge: 'GLOBAL THREAT SURFACE',
      visual2Title: 'Cross-Border Misinformation & Impersonation',
      visual2Caption:
        'From election disinformation to executive voice/video scams, accessible verification tools help citizens and investigators verify media before sharing.',
      impactPoints: [
        {
          title: 'Financial & Identity Fraud',
          description: 'Attackers use face-swapped videos and synthetic IDs to bypass KYC checks and impersonate executives.',
        },
        {
          title: 'Journalism & Election Integrity',
          description: 'Fabricated clips of public figures erode trust and require rapid, explainable triage before publication.',
        },
        {
          title: 'Personal Safety & Harassment',
          description: 'Non-consensual synthetic imagery disproportionately targets everyday individuals who need accessible verification.',
        },
      ],
    },
    capabilities: {
      eyebrow: 'Core Forensic Capabilities',
      title: 'Built for Explainable, Evidence-Grade Triage',
      subtitle:
        'Every upload passes through cryptographic hashing, vision transformer classification, and visual explainability.',
      items: [
        {
          code: 'CAP-01',
          title: 'Image Deepfake Detection',
          summary:
            'Evaluates still photographs (JPG, PNG) for synthetic generation artifacts, blending seams, and unnatural facial texture.',
          specs: ['SigLIP2 vision classification', 'Gradient saliency heatmaps', '4×4 occlusion sensitivity'],
        },
        {
          code: 'CAP-02',
          title: 'Video Frame Sampling',
          summary:
            'Extracts evenly spaced frames from MP4, MOV, and AVI streams to detect frame-level manipulation hidden at normal playback.',
          specs: ['OpenCV stream decoding', 'Median probability aggregation', 'Per-frame verdict timeline'],
        },
        {
          code: 'CAP-03',
          title: 'SHA-256 Chain of Custody',
          summary:
            'Computes a cryptographic SHA-256 digest in your browser before upload so original evidence remains verifiable and unaltered.',
          specs: ['Client-side Web Crypto hash', 'Read-only media handling', 'Exportable PDF case reports'],
        },
        {
          code: 'CAP-04',
          title: 'Three-Tier Forensic Verdict',
          summary:
            'Maps raw model probabilities into clear Authentic, Suspicious, and Manipulated tiers with confidence margins.',
          specs: ['Authentic (< 40% fake prob)', 'Suspicious (40%–70% fake prob)', 'Manipulated (≥ 70% fake prob)'],
        },
      ],
    },
    howItWorks: {
      eyebrow: 'Workflow',
      title: 'From Upload to Explainable Verdict in 3 Steps',
      subtitle: 'Designed for speed, transparency, and reproducible forensic documentation.',
      steps: [
        {
          step: '01',
          title: 'Stage & Fingerprint Media',
          description:
            'Drop an image or video. Your browser computes its SHA-256 hash immediately without modifying the original file.',
        },
        {
          step: '02',
          title: 'Run SigLIP2 + XAI Inspection',
          description:
            'The backend classifies the image (or sampled video frames) and generates gradient heatmaps and occlusion region scores.',
        },
        {
          step: '03',
          title: 'Review & Export Case Report',
          description:
            'Inspect the Real vs. Fake probability breakdown, AI narrative summary, and download a structured PDF report.',
        },
      ],
    },
    preview: {
      eyebrow: 'Interactive Analysis Preview',
      title: 'See How ANVIX Surfaces Manipulation Evidence',
      subtitle: 'Switch between a manipulated video sample and an authentic press photo inspection.',
      sampleTabs: [
        {
          id: 'video-sample',
          tabLabel: 'Sample 01 · Video Clip',
          verdictLabel: 'Manipulated',
          summary:
            'Strong synthetic indicators detected across sampled facial frames, with elevated occlusion sensitivity around the mouth and jawline.',
        },
        {
          id: 'image-sample',
          tabLabel: 'Sample 02 · Still Photo',
          verdictLabel: 'Authentic',
          summary:
            'No significant synthetic manipulation indicators observed; natural skin micro-texture and consistent lighting across facial patches.',
        },
      ],
    },
    useCases: {
      eyebrow: 'Who Uses ANVIX',
      title: 'Practical Verification Across High-Stakes Workflows',
      subtitle: 'Built for newsrooms, investigators, trust & safety teams, and everyday citizens.',
      items: [
        {
          title: 'Newsrooms & Fact-Checkers',
          audience: 'Editorial & Verification Teams',
          description: 'Screen viral photos and user-submitted clips before publication to flag synthetic alterations early.',
        },
        {
          title: 'Cybercrime & Fraud Triage',
          audience: 'Analysts & Incident Responders',
          description: 'Inspect suspected impersonation videos while preserving SHA-256 hashes and structured PDF case logs.',
        },
        {
          title: 'Everyday Digital Safety',
          audience: 'Citizens & Organizations',
          description: 'Verify suspicious media with 10 free monthly checks in English or Hindi—no forensic background required.',
        },
      ],
    },
    responsibleAi: {
      eyebrow: 'Responsible AI',
      title: 'Transparent Limitations & Human-First Design',
      subtitle: 'AI detectors are decision-support tools—not infallible judges.',
      pillars: [
        {
          title: 'Read-Only Evidence Handling',
          description:
            'Files are hashed locally with SHA-256 and processed solely for inspection without altering your source media.',
        },
        {
          title: 'Probabilistic, Not Absolute',
          description:
            'Heavy social-media compression, low lighting, or unseen generators can lower confidence. Always pair scores with human review.',
        },
        {
          title: 'Explainability Over Black Boxes',
          description:
            'Gradient heatmaps and occlusion region scores show which image regions influenced the model’s decision.',
        },
      ],
    },
    faq: {
      eyebrow: 'Frequently Asked Questions',
      title: 'Common Questions About ANVIX',
      items: [
        {
          question: 'How many free checks do I get per month?',
          answer:
            'Every user can upload and test up to 10 images or videos per calendar month for free. Your quota automatically resets on the 1st of the next month.',
        },
        {
          question: 'Which file formats and sizes are supported?',
          answer:
            'ANVIX supports images (JPG, JPEG, PNG up to 50 MB) and videos (MP4, MOV, AVI up to 70 MB).',
        },
        {
          question: 'Which AI model powers the detection?',
          answer:
            'ANVIX uses SigLIP2 (prithivMLmods/Deepfake-Detect-Siglip2) combined with gradient attribution heatmaps and 4×4 occlusion sensitivity.',
        },
        {
          question: 'Are results 100% legally conclusive?',
          answer:
            'No. Deepfake detection provides probabilistic forensic indicators and should always be corroborated with source provenance and human review.',
        },
      ],
    },
    ctaBanner: {
      title: 'Ready to Verify Suspicious Media?',
      subtitle: 'Start with 10 free image or video checks every month—no complex setup required.',
      primaryBtn: 'Start Free Scan',
      secondaryBtn: 'Learn How It Works',
    },
  },
  hi: {
    nav: {
      overview: 'अवलोकन',
      globalProblem: 'वैश्विक संकट',
      capabilities: 'क्षमताएँ',
      howItWorks: 'यह कैसे काम करता है',
      preview: 'विश्लेषण पूर्वावलोकन',
      useCases: 'उपयोग के मामले',
      responsibleAi: 'जिम्मेदार AI',
      faq: 'सामान्य प्रश्न',
      analyzeMedia: 'मीडिया जाँचें',
    },
    hero: {
      badge: 'AI-संचालित डिजिटल फॉरेंसिक और डीपफेक पहचान',
      titleLine1: 'जो असली दिखता है,',
      titleHighlight: 'उसके पार देखें।',
      subtitle:
        'ANVIX एक डिजिटल मीडिया सत्यापन प्लेटफ़ॉर्म है जो संदिग्ध फ़ोटो और वीडियो में कृत्रिम हेरफेर (Deepfake) की जाँच करता है। SHA-256 फ़िंगरप्रिंटिंग, वीडियो फ़्रेम सैंपलिंग और SigLIP2 डीप लर्निंग (Gradient XAI हीटमैप के साथ) को जोड़कर ANVIX विश्लेषकों, पत्रकारों और आम उपयोगकर्ताओं को स्पष्ट फॉरेंसिक परिणाम देता है।',
      primaryCta: 'मुफ़्त मीडिया जाँचें',
      secondaryCta: 'वैश्विक संकट समझें',
      quotaNote: 'हर महीने 10 मुफ़्त इमेज या वीडियो जाँच · अगले महीने की 1 तारीख को स्वतः रीसेट',
      trustPills: ['SHA-256 सुरक्षा', 'SigLIP2 + Gradient XAI', '10 मुफ़्त जाँच / माह'],
      scanCardBadge: 'लाइव फॉरेंसिक इंजन · SIGLIP2',
      scanCardTitle: 'पिक्सेल और चेहरे की हेरफेर जाँच',
      scanCardSubtitle: 'ग्रेडिएंट एट्रिब्यूशन + 4×4 ऑक्लूज़न संवेदनशीलता',
    },
    globalProblem: {
      eyebrow: 'वैश्विक डीपफेक संकट',
      title: 'सिंथेटिक मीडिया इंसानी भरोसे से तेज़ी से बढ़ रहा है',
      subtitle:
        'अत्यधिक वास्तविक दिखने वाले AI फेस-स्वैप, वॉयस क्लोनिंग और नकली तस्वीरें आज सोशल मीडिया, बैंकिंग और समाचारों में तेज़ी से फैल रही हैं—जिससे डिजिटल सत्यापन एक वैश्विक आवश्यकता बन गया है।',
      stats: [
        {
          value: '10×',
          label: 'डीपफेक धोखाधड़ी में उछाल',
          detail: 'बैंकिंग, ऑनलाइन भर्ती और सोशल प्लेटफ़ॉर्म पर पहचान की नकल और सिंथेटिक मीडिया घोटाले कई गुना बढ़े हैं।',
        },
        {
          value: '500K+',
          label: 'रोज़ाना शेयर होने वाले नकली क्लिप',
          detail: 'फैक्ट-चेकर्स के पहुँचने से पहले ही AI-जनित फ़ोटो और बदले गए वीडियो सीमाओं के पार वायरल हो जाते हैं।',
        },
        {
          value: '78%',
          label: 'इंसानों द्वारा गलत पहचान',
          detail: 'फॉरेंसिक टूल्स के बिना अधिकांश लोग आधुनिक AI चेहरों और असली तस्वीरों के बीच अंतर नहीं कर पाते।',
        },
      ],
      visual1Badge: 'असली बनाम सिंथेटिक',
      visual1Title: 'सूक्ष्म चेहरे के बदलाव जो नग्न आँखों से नहीं दिखते',
      visual1Caption:
        'आधुनिक AI जनरेटर वास्तविक जैसी त्वचा और रोशनी बनाते हैं, लेकिन किनारों और पैच स्तर पर सूक्ष्म विसंगतियाँ छोड़ देते हैं जिन्हें SigLIP2 पकड़ता है।',
      visual2Badge: 'वैश्विक खतरा',
      visual2Title: 'सीमा-पार गलत सूचना और पहचान की चोरी',
      visual2Caption:
        'चुनावी भ्रामक सूचना से लेकर वीडियो स्कैम तक, सरल सत्यापन टूल्स नागरिकों और जाँचकर्ताओं को शेयर करने से पहले जाँचने में मदद करते हैं।',
      impactPoints: [
        {
          title: 'वित्तीय और पहचान धोखाधड़ी',
          description: 'हमलावर KYC जाँच को चकमा देने और अधिकारियों की नकल करने के लिए फेस-स्वैप वीडियो का उपयोग करते हैं।',
        },
        {
          title: 'पत्रकारिता और चुनावी अखंडता',
          description: 'प्रमुख व्यक्तियों के नकली वीडियो जनता का भरोसा तोड़ते हैं और प्रकाशन से पहले तेज़ जाँच मांगते हैं।',
        },
        {
          title: 'व्यक्तिगत सुरक्षा और उत्पीड़न',
          description: 'बिना सहमति के बनाई गई सिंथेटिक तस्वीरें आम लोगों को निशाना बनाती हैं, जिन्हें सुलभ सत्यापन की जरूरत है।',
        },
      ],
    },
    capabilities: {
      eyebrow: 'मुख्य फॉरेंसिक क्षमताएँ',
      title: 'पारदर्शी और साक्ष्य-आधारित जाँच के लिए निर्मित',
      subtitle: 'हर अपलोड क्रिप्टोग्राफ़िक हैशिंग, विज़न ट्रांसफ़ॉर्मर वर्गीकरण और विज़ुअल व्याख्या से गुज़रता है।',
      items: [
        {
          code: 'CAP-01',
          title: 'इमेज डीपफेक पहचान',
          summary:
            'स्थिर फ़ोटो (JPG, PNG) में सिंथेटिक जनरेशन के निशान, ब्लेंडिंग सीम और असामान्य चेहरे की बनावट की जाँच करता है।',
          specs: ['SigLIP2 विज़न वर्गीकरण', 'ग्रेडिएंट हीटमैप व्याख्या', '4×4 ऑक्लूज़न संवेदनशीलता'],
        },
        {
          code: 'CAP-02',
          title: 'वीडियो फ़्रेम सैंपलिंग',
          summary:
            'MP4, MOV और AVI वीडियो से समान अंतराल पर फ़्रेम निकालकर सामान्य प्लेबैक में छिपी हेरफेर को उजागर करता है।',
          specs: ['OpenCV स्ट्रीम डिकोडिंग', 'मीडियन प्रोबेबिलिटी स्कोर', 'प्रति-फ़्रेम टाइमलाइन'],
        },
        {
          code: 'CAP-03',
          title: 'SHA-256 साक्ष्य सुरक्षा',
          summary:
            'अपलोड से पहले आपके ब्राउज़र में SHA-256 हैश तैयार करता है ताकि मूल फ़ाइल अपरिवर्तित और सत्यापन योग्य रहे।',
          specs: ['ब्राउज़र में Web Crypto हैश', 'रीड-ओनली मीडिया प्रोसेसिंग', 'डाउनलोड योग्य PDF रिपोर्ट'],
        },
        {
          code: 'CAP-04',
          title: 'तीन-स्तरीय फॉरेंसिक निर्णय',
          summary:
            'मॉडल की संभावनाओं को स्पष्ट Authentic, Suspicious और Manipulated श्रेणियों में बदलता है।',
          specs: ['Authentic (< 40% नकली संभावना)', 'Suspicious (40%–70% संभावना)', 'Manipulated (≥ 70% संभावना)'],
        },
      ],
    },
    howItWorks: {
      eyebrow: 'कार्यप्रणाली',
      title: 'अपलोड से स्पष्ट निर्णय तक 3 आसान चरण',
      subtitle: 'तेज़, पारदर्शी और विश्वसनीय फॉरेंसिक दस्तावेज़ीकरण के लिए डिज़ाइन किया गया।',
      steps: [
        {
          step: '01',
          title: 'मीडिया अपलोड और हैशिंग',
          description: 'फ़ोटो या वीडियो चुनें। आपका ब्राउज़र बिना फ़ाइल बदले तुरंत SHA-256 फ़िंगरप्रिंट बनाता है।',
        },
        {
          step: '02',
          title: 'SigLIP2 + XAI जाँच',
          description: 'बैकएंड मॉडल फ़ोटो (या वीडियो फ़्रेम) का विश्लेषण करता है और हीटमैप व ऑक्लूज़न स्कोर तैयार करता है।',
        },
        {
          step: '03',
          title: 'निर्णय देखें और PDF रिपोर्ट लें',
          description: 'असली बनाम नकली प्रतिशत, AI सारांश देखें और एक क्लिक में PDF रिपोर्ट डाउनलोड करें।',
        },
      ],
    },
    preview: {
      eyebrow: 'विश्लेषण पूर्वावलोकन',
      title: 'देखें कि ANVIX हेरफेर के प्रमाण कैसे दिखाता है',
      subtitle: 'हेरफेर किए गए वीडियो सैंपल और असली प्रेस फ़ोटो जाँच के बीच स्विच करें।',
      sampleTabs: [
        {
          id: 'video-sample',
          tabLabel: 'सैंपल 01 · वीडियो क्लिप',
          verdictLabel: 'Manipulated',
          summary:
            'सैंपल किए गए चेहरे के फ़्रेम में मजबूत सिंथेटिक संकेत मिले, विशेष रूप से मुँह और जबड़े के आसपास उच्च ऑक्लूज़न संवेदनशीलता।',
        },
        {
          id: 'image-sample',
          tabLabel: 'सैंपल 02 · स्थिर फ़ोटो',
          verdictLabel: 'Authentic',
          summary:
            'कोई महत्वपूर्ण सिंथेटिक हेरफेर नहीं मिला; चेहरे के सभी हिस्सों में प्राकृतिक त्वचा बनावट और समान रोशनी पाई गई।',
        },
      ],
    },
    useCases: {
      eyebrow: 'ANVIX कौन उपयोग करता है',
      title: 'संवेदनशील कार्यों में व्यावहारिक सत्यापन',
      subtitle: 'न्यूज़रूम, जाँचकर्ताओं, सुरक्षा टीमों और आम नागरिकों के लिए।',
      items: [
        {
          title: 'न्यूज़रूम और फैक्ट-चेकर्स',
          audience: 'संपादकीय और सत्यापन टीमें',
          description: 'प्रकाशन से पहले वायरल फ़ोटो और वीडियो क्लिप की जाँच कर सिंथेटिक बदलावों को तुरंत पकड़ें।',
        },
        {
          title: 'साइबर क्राइम और फ्रॉड जाँच',
          audience: 'फॉरेंसिक विश्लेषक',
          description: 'SHA-256 हैश और PDF केस रिपोर्ट सुरक्षित रखते हुए संदिग्ध वीडियो की जाँच करें।',
        },
        {
          title: 'दैनिक डिजिटल सुरक्षा',
          audience: 'आम नागरिक और संगठन',
          description: 'अंग्रेजी या हिंदी में हर महीने 10 मुफ़्त जाँच के साथ किसी भी संदिग्ध मीडिया को सत्यापित करें।',
        },
      ],
    },
    responsibleAi: {
      eyebrow: 'जिम्मेदार AI',
      title: 'पारदर्शी सीमाएँ और मानव-प्रथम दृष्टिकोण',
      subtitle: 'AI डिटेक्टर निर्णय-सहायक उपकरण हैं—अंतिम न्यायाधीश नहीं।',
      pillars: [
        {
          title: 'रीड-ओनली साक्ष्य प्रबंधन',
          description: 'फ़ाइलों का SHA-256 हैश ब्राउज़र में बनता है और बिना मूल फ़ाइल बदले केवल जाँच के लिए उपयोग होता है।',
        },
        {
          title: 'संभाव्य परिणाम, पूर्ण प्रमाण नहीं',
          description: 'सोशल मीडिया कम्प्रेशन, कम रोशनी या नए AI मॉडल स्कोर को प्रभावित कर सकते हैं। हमेशा मानवीय समीक्षा करें।',
        },
        {
          title: 'ब्लैक-बॉक्स नहीं, स्पष्ट व्याख्या',
          description: 'ग्रेडिएंट हीटमैप और ऑक्लूज़न स्कोर दिखाते हैं कि तस्वीर के किस हिस्से ने मॉडल के निर्णय को प्रभावित किया।',
        },
      ],
    },
    faq: {
      eyebrow: 'अक्सर पूछे जाने वाले प्रश्न',
      title: 'ANVIX के बारे में सामान्य प्रश्न',
      items: [
        {
          question: 'मुझे हर महीने कितनी मुफ़्त जाँच मिलती हैं?',
          answer:
            'हर उपयोगकर्ता प्रति माह अधिकतम 10 फ़ोटो या वीडियो मुफ़्त में अपलोड और जाँच सकता है। अगले महीने की 1 तारीख को सीमा स्वतः रीसेट हो जाती है।',
        },
        {
          question: 'कौन-कौन से फ़ाइल फ़ॉर्मेट समर्थित हैं?',
          answer:
            'ANVIX फ़ोटो (JPG, JPEG, PNG — 50 MB तक) और वीडियो (MP4, MOV, AVI — 70 MB तक) स्वीकार करता है।',
        },
        {
          question: 'पहचान के लिए कौन सा AI मॉडल उपयोग होता है?',
          answer:
            'ANVIX में SigLIP2 (prithivMLmods/Deepfake-Detect-Siglip2) मॉडल के साथ ग्रेडिएंट XAI हीटमैप और 4×4 ऑक्लूज़न विश्लेषण का उपयोग होता है।',
        },
        {
          question: 'क्या परिणाम 100% कानूनी रूप से निर्णायक हैं?',
          answer:
            'नहीं। डीपफेक डिटेक्शन संभाव्य फॉरेंसिक संकेत देता है और इसे हमेशा स्रोत की पुष्टि तथा मानवीय समीक्षा के साथ उपयोग किया जाना चाहिए।',
        },
      ],
    },
    ctaBanner: {
      title: 'संदिग्ध मीडिया की जाँच के लिए तैयार हैं?',
      subtitle: 'हर महीने 10 मुफ़्त इमेज या वीडियो जाँच के साथ शुरू करें।',
      primaryBtn: 'मुफ़्त स्कैन शुरू करें',
      secondaryBtn: 'यह कैसे काम करता है जानें',
    },
  },
}
