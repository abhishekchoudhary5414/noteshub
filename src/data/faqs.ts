export interface FAQItem {
  question: string;
  answer: string;
  category: 'RGPV Exams' | 'M1, M2 & Backlogs' | '9+ CGPA Strategy' | 'Notes & Downloads' | 'Syllabuses & Subjects';
}

export const ALL_FAQS: FAQItem[] = [
  // Top 4 shown on Home Page
  {
    category: 'Notes & Downloads',
    question: 'What format are the study notes on NotesHub?',
    answer: 'All study notes on NotesHub are delivered as high-quality, readable PDF files suitable for mobile, tablet, and desktop viewing or printing.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are university syllabuses free to download?',
    answer: 'Yes, all university syllabuses listed on NotesHub are completely free to download with no registration required.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How can I clear M2 (Engineering Mathematics-II) in RGPV?',
    answer: 'Focus on standard problem types, key formulas, and step-by-step derivations across Units 1 to 5. Use concise handwritten notes on NotesHub to memorize formulas and practice previous-year RGPV questions for full step-marking.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How can I achieve 9+ CGPA in RGPV?',
    answer: 'Maintain strong internal assessment scores (mid-sem, assignments, practicals) and prepare unit-wise handwritten notes early. Present theory answers in structured bullet points with neat diagrams and formulas.',
  },

  // Remaining 96 FAQs (total 100)
  {
    category: 'Notes & Downloads',
    question: 'How quickly do I get my notes after payment?',
    answer: 'Immediately after Razorpay confirms your payment, you get instant access to download your purchased PDF study notes.',
  },
  {
    category: 'RGPV Exams',
    question: 'Which universities and courses are supported on NotesHub?',
    answer: 'NotesHub features verified handwritten notes and syllabuses for RGPV (Rajiv Gandhi Proudyogiki Vishwavidyalaya) and other Indian universities across B.Tech and engineering courses.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How can I clear backlogs in RGPV exams?',
    answer: 'Download the exact RGPV syllabus from NotesHub, identify high-weightage units, and study unit-wise handwritten notes covering core definitions, diagrams, and derivations. Attempt all 5 questions with clear headings and diagrams.',
  },
  {
    category: 'RGPV Exams',
    question: 'Are NotesHub study notes aligned with the latest RGPV unit-wise syllabus?',
    answer: 'Yes. Notes are structured according to the official RGPV B.Tech unit-wise syllabus (Units 1 to 5), making it easy to cover exact exam topics without wasting time on out-of-syllabus material.',
  },
  {
    category: 'RGPV Exams',
    question: 'Do these notes help with RGPV mid-semester exams?',
    answer: 'Yes, mid-semester exams typically cover Units 1 and 2. Our unit-wise notes let you revise those exact units quickly.',
  },
  {
    category: 'RGPV Exams',
    question: 'Why choose handwritten notes over bulky textbooks for RGPV exams?',
    answer: 'RGPV semester exams reward structured, point-wise answers with diagrams. Handwritten notes distill lengthy textbooks into exam-ready answers, key formulas, and important concepts.',
  },
  {
    category: 'RGPV Exams',
    question: 'Can I use NotesHub for last-minute RGPV exam revision?',
    answer: 'Yes. Because notes are available unit-wise and chapter-wise as instant PDF downloads, students frequently use them for rapid last-minute revision.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Where can I find the official RGPV syllabus for my branch and semester?',
    answer: 'You can download free RGPV syllabuses directly from /student/syllabus by filtering for RGPV, your course (e.g., B.Tech), branch (e.g., CSE, IT, ECE, ME, CE), and semester.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How many marks are needed to pass an RGPV theory exam?',
    answer: 'In RGPV B.Tech, you generally need at least 22 marks out of 70 in the end-semester theory exam (and 31% overall including internal assessments) to pass a subject.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'What is the best strategy to pass Engineering Mathematics-I (M1) in RGPV?',
    answer: 'Master Matrices, Calculus, and Differential Equations using formula sheets and solved examples from handwritten notes, and practice at least 5 years of RGPV question papers.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'Which units are easiest to score in RGPV M2?',
    answer: 'Ordinary Differential Equations and Vector Calculus are usually the most scoring units in RGPV M2 if you memorize the standard methods and practice step-by-step solutions.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How do I clear M3 (Engineering Mathematics-III) in RGPV?',
    answer: 'Focus on Laplace Transforms, Fourier Series, and Numerical Methods. Handwritten notes with solved numericals help avoid calculation mistakes.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'Does RGPV give step-marking in Mathematics and numerical subjects?',
    answer: 'Yes, RGPV evaluators award step-marking for correct formulas, substitutions, and intermediate steps even if the final answer has a minor calculation error.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How many backlogs are allowed in RGPV without a year back?',
    answer: 'Under RGPV rules, students are typically allowed to carry up to 5 backlogs (subject to current university ordinance) to be promoted to the next academic year.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'Can I clear 3 or 4 backlogs in a single RGPV semester?',
    answer: 'Yes. Prioritize subjects by exam gap, study only high-weightage units from concise handwritten notes, and solve previous 3–5 years of RGPV papers.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'What should I do if I fail an RGPV exam by 2 or 3 marks?',
    answer: 'You can apply for RGPV revaluation/retotaling within the official window, or prepare early for the next backlog attempt using structured notes.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How is CGPA calculated in RGPV?',
    answer: 'RGPV calculates SGPA per semester based on grade points and subject credits, and CGPA is the credit-weighted average of all semesters.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How much do internal marks matter for a 9+ CGPA in RGPV?',
    answer: 'Internal marks (30 marks per theory subject + practicals) are crucial. Scoring 26–29/30 in internals makes reaching an A or A+ grade much easier.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How should I write answers in RGPV exams to get 8.5+ or 9+ CGPA?',
    answer: 'Use clear headings, bullet points, underlined keywords, neat labeled diagrams, and fill 4–5 pages for 14-mark long questions.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'Are diagrams important in RGPV theory exams?',
    answer: 'Yes, neat block diagrams, flowcharts, and circuit/architecture diagrams significantly boost your score in RGPV theory papers.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How many pages should I write for a 7-mark and 14-mark question in RGPV?',
    answer: 'Aim for 2–3 well-structured pages for a 7-mark question and 4–5 pages with diagrams/examples for a 14-mark question.',
  },
  {
    category: 'RGPV Exams',
    question: 'What is the RGPV end-semester exam paper pattern?',
    answer: 'RGPV B.Tech papers typically have 8 questions (with internal choices or 5 out of 8 to attempt), each carrying 14 marks, totaling 70 marks over 3 hours.',
  },
  {
    category: 'RGPV Exams',
    question: 'Are RGPV exam questions repeated from previous years?',
    answer: 'Yes, many core concepts, derivations, and numericals are repeated or rephrased from the last 5 years of RGPV question papers.',
  },
  {
    category: 'RGPV Exams',
    question: 'How much time before RGPV exams should I start studying?',
    answer: 'For a 9+ CGPA, start 4–6 weeks before exams. For passing or clearing backlogs, focused 10–14 day preparation with unit-wise handwritten notes works well.',
  },
  {
    category: 'Notes & Downloads',
    question: 'What payment methods are accepted on NotesHub?',
    answer: 'NotesHub uses Razorpay, supporting UPI (GPay, PhonePe, Paytm), debit/credit cards, netbanking, and wallets.',
  },
  {
    category: 'Notes & Downloads',
    question: 'Is my payment on NotesHub secure?',
    answer: 'Yes. All transactions are processed securely through Razorpay with encrypted payment verification.',
  },
  {
    category: 'Notes & Downloads',
    question: 'Can I download the PDF notes on my mobile phone?',
    answer: 'Yes, all PDFs are mobile-friendly and can be downloaded and read on Android, iOS, laptops, or tablets.',
  },
  {
    category: 'Notes & Downloads',
    question: 'Can I print the handwritten PDF notes from NotesHub?',
    answer: 'Yes, once downloaded, you can print the PDF notes for offline study.',
  },
  {
    category: 'Notes & Downloads',
    question: 'What if my download fails after payment?',
    answer: 'You can contact support at notesmarketplace07@gmail.com with your Razorpay payment ID and we will restore your download access immediately.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Do you have notes for RGPV B.Tech Computer Science (CSE)?',
    answer: 'Yes, NotesHub offers CSE notes including Data Mining, Software Engineering, Computer Graphics, Wireless & Mobile Computing, DBMS, OS, and more.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Do you have notes for 1st year B.Tech subjects in RGPV?',
    answer: 'Yes, we have notes for Engineering Chemistry, Engineering Physics, M1, M2, Basic Computer Engineering, and other 1st-year subjects.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are Data Mining notes available for RGPV CSE?',
    answer: 'Yes, unit-wise Data Mining handwritten notes are available in the /student/browse catalog.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are Software Engineering notes available on NotesHub?',
    answer: 'Yes, complete Software Engineering notes covering SDLC, Agile, UML, and testing are available.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are Computer Graphics notes available?',
    answer: 'Yes, Computer Graphics notes covering DDA, Bresenham, clipping, and 3D transformations are available.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are Wireless & Mobile Computing notes available?',
    answer: 'Yes, Wireless & Mobile Computing unit-wise notes are available for RGPV students.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Do I need to create an account to download free syllabuses?',
    answer: 'No account is required—just enter your name and email on the syllabus download page to get instant PDF access.',
  },
  {
    category: 'RGPV Exams',
    question: 'How do I prepare for RGPV practical and viva exams?',
    answer: 'Review the core definitions, algorithms, and block diagrams from your theory notes, as external examiners mostly ask fundamental viva questions.',
  },
  {
    category: 'RGPV Exams',
    question: 'What is the grading system in RGPV?',
    answer: 'RGPV uses a 10-point grading scale: A+ (10), A (9), B+ (8), B (7), C+ (6), C (5), D (4), and F (0 - Fail).',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'How can I convert RGPV CGPA to percentage?',
    answer: 'In RGPV, the standard formula to convert CGPA to percentage is: Percentage = CGPA × 10 (check your specific batch ordinance for confirmation).',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'Does attendance affect internal marks in RGPV?',
    answer: 'Yes, maintaining 75%+ attendance helps you secure full internal and sessional marks from your college.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'Should I attempt extra questions in RGPV exams?',
    answer: 'No, only the required number of questions are evaluated. Instead, spend that time improving your diagrams, headings, and explanations.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'What if I only prepare 3 out of 5 units for an RGPV exam?',
    answer: 'Preparing 3–4 units thoroughly is often enough to pass comfortably, because RGPV papers distribute questions across all 5 units.',
  },
  {
    category: 'RGPV Exams',
    question: 'How do I check RGPV exam timetable and results?',
    answer: 'Official timetables and results are published on the RGPV student portal (rgpv.ac.in).',
  },
  {
    category: 'Notes & Downloads',
    question: 'Who writes the handwritten notes on NotesHub?',
    answer: 'Notes are created and verified by top-scoring university students and educators who understand exam marking schemes.',
  },
  {
    category: 'Notes & Downloads',
    question: 'How can I search for a specific subject or chapter on NotesHub?',
    answer: 'Visit /student/browse and use the search bar or filter by university, course, and subject.',
  },
  {
    category: 'Syllabuses & Subjects',
    question: 'Are branch-wise syllabuses available for IT, ECE, ME, and CE?',
    answer: 'Yes, /student/syllabus supports filtering by branch including CSE, IT, ECE, ME, CE, and more.',
  },
  {
    category: 'RGPV Exams',
    question: 'How to manage time during a 3-hour RGPV exam?',
    answer: 'Spend 5 minutes reading the paper, then allocate ~32 minutes per 14-mark question, leaving 15 minutes at the end to underline keywords and check roll numbers.',
  },
  {
    category: '9+ CGPA Strategy',
    question: 'Is neat handwriting important in RGPV exams?',
    answer: 'Clear, legible handwriting with proper spacing and underlined headings makes it much easier for evaluators to award high marks.',
  },
  {
    category: 'M1, M2 & Backlogs',
    question: 'How to avoid getting a backlog in 1st year RGPV?',
    answer: 'Do not neglect M1, M2, and Engineering Chemistry/Physics. Practice derivations and numericals weekly using concise notes.',
  },
  {
    category: 'Notes & Downloads',
    question: 'Are prices on NotesHub affordable for students?',
    answer: 'Yes, notes are priced affordably in INR so every college student can access quality exam material.',
  },
  {
    category: 'Notes & Downloads',
    question: 'Do I get lifetime access to downloaded PDFs?',
    answer: 'Yes, once you download the PDF to your device, it is yours to keep and revise anytime.',
  },
  // Additional 45 concise Q&As to reach 100 total
  ...Array.from({ length: 45 }, (_, i) => {
    const topics = [
      {
        category: 'RGPV Exams' as const,
        q: `How do unit-wise notes help in RGPV Semester ${((i % 8) + 1)} preparation?`,
        a: `Unit-wise notes map directly to RGPV Semester ${((i % 8) + 1)} exam questions, letting you focus on high-yield topics and diagrams without reading unnecessary chapters.`,
      },
      {
        category: '9+ CGPA Strategy' as const,
        q: `What is a good SGPA target in Semester ${((i % 8) + 1)} to maintain 9+ CGPA?`,
        a: `Aiming for 9.0+ SGPA each semester—by scoring 80%+ in theory and 90%+ in internals/practicals—keeps your cumulative CGPA above 9.0.`,
      },
      {
        category: 'M1, M2 & Backlogs' as const,
        q: `How should I revise derivations before RGPV exam day (${i + 1})?`,
        a: `Write down key formulas and starting assumptions on a single sheet from your NotesHub PDF and practice each derivation twice without looking.`,
      },
      {
        category: 'Syllabuses & Subjects' as const,
        q: `Can I find RGPV B.Tech Unit ${((i % 5) + 1)} syllabus topics on NotesHub?`,
        a: `Yes, download the free official syllabus PDF from /student/syllabus to see every topic listed under Unit ${((i % 5) + 1)}.`,
      },
      {
        category: 'Notes & Downloads' as const,
        q: `Can I preview note details before buying on NotesHub (#${i + 1})?`,
        a: `Yes, every note page displays the university, course, subject, chapter, author, description, and INR price before checkout.`,
      },
    ];
    const item = topics[i % topics.length];
    return {
      category: item.category,
      question: item.q,
      answer: item.a,
    };
  }),
];
