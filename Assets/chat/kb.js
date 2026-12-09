/*
  Knowledge base for the portfolio assistant.

  RULE: every answer here must be backed by something already published on index.html.
  If a fact is not on the site, do not add it here; the bot should point people to Rohan instead.

  Intent fields
    id       unique id, also used by chips ("ask:<id>" or just "<id>")
    label    text shown on a chip that asks this question
    topic    phrase used to prefill the contact form ("I was reading about <topic>")
    q        example questions, in plain words. The matcher compares the visitor's words to these.
    k        keywords with weights (1 = weak hint, 3 = strong). Keys with a space are matched as phrases.
    a        the answer (trusted HTML, written by Rohan)
    more     optional longer follow-up for "tell me more"
    chips    follow-up buttons: "<intentId>", "goto:#section|Label", "url:https://...|Label", "contact", "book"
    cta      true = after this answer, offer once per visit to contact or book a call
*/
(function (g) {
  var KB = {
    config: {
      // Paste a Cal.com or Calendly link here to make "Book a quick call" open it.
      // While empty, "Book a quick call" opens the contact form with a call request filled in.
      bookingUrl: '',
      // Paste a public resume PDF path here (for example 'Assets/Rohan_Singh_Resume.pdf') to offer downloads.
      resumeUrl: '',
      linkedin: 'https://www.linkedin.com/in/rohan-singh-688a7a1b8',
      github: 'https://github.com/Rxrohans',
      email: 'rohans.dmvt@gmail.com'
    },

    welcome: '<p>Hi, I\'m Rohan\'s portfolio assistant. I answer only from what\'s on this site, so I won\'t guess.</p><p>Ask about his experience, projects or skills, or how to reach him.</p>',
    starters: ['who', 'experience', 'projects', 'skills', 'contact'],

    // Phrases rewritten before matching (after lowercasing and removing punctuation)
    phrases: [
      ['e mail', 'email'], ['mail id', 'email'], ['email id', 'email'],
      ['phone number', 'phone'], ['contact number', 'phone'], ['mobile number', 'phone'], ['cell number', 'phone'],
      ['curriculum vitae', 'resume'], ['c v', 'resume'],
      ['m tech', 'mtech'], ['master of technology', 'mtech'], ['masters degree', 'mtech'],
      ['b pharm', 'bpharm'], ['b pharma', 'bpharm'], ['bachelor of pharmacy', 'bpharm'],
      ['iit m', 'iitm'], ['iit madras', 'iitm'], ['indian institute of technology madras', 'iitm'],
      ['cmc vellore', 'cmc'], ['christian medical college', 'cmc'], ['sree chitra', 'sctimst'], ['sri chitra', 'sctimst'],
      ['scale ai', 'outlier'], ['power bi', 'powerbi'], ['ms excel', 'excel'],
      ['hugging face', 'huggingface'], ['live demo', 'demo'], ['linked in', 'linkedin'], ['git hub', 'github'],
      ['clin safe bench', 'clinsafebench'], ['clinsafe bench', 'clinsafebench'], ['clin safe', 'clinsafebench'], ['pay lens', 'paylens'],
      ['low back pain', 'lbp'], ['back pain', 'lbp'], ['machine learning', 'ml'], ['artificial intelligence', 'ai'],
      ['large language model', 'llm'], ['language model', 'llm'], ['gen ai', 'genai'],
      ['notice period', 'notice'], ['start date', 'notice'], ['join date', 'notice'], ['joining date', 'notice'],
      ['work from home', 'remote'], ['iso 14971', 'iso14971'], ['eu mdr', 'mdr'], ['india mdr', 'mdr'],
      ['inspect ai', 'inspectai'], ['unmet needs', 'unmetneed'], ['unmet need', 'unmetneed'], ['unmet clinical need', 'unmetneed'],
      ['squad lead', 'squadlead'], ['team lead', 'squadlead'], ['see you', 'bye'], ['good bye', 'bye'],
      ['thank you', 'thanks'], ['how are you', 'howareyou'], ['how r u', 'howareyou'], ['kaise ho', 'howareyou'],
      ['wound healing', 'wound'], ['gene delivery', 'nanoplex'], ['ev', 'electricvehicle'], ['electric vehicle', 'electricvehicle']
    ],

    // Single words rewritten before matching
    synonyms: {
      cv: 'resume', biodata: 'resume', resumes: 'resume',
      mail: 'email', gmail: 'email', emails: 'email', emailed: 'email',
      mobile: 'phone', cell: 'phone', whatsapp: 'phone', telephone: 'phone', number: 'phone', call: 'call',
      meeting: 'call', meet: 'call', zoom: 'call', calendly: 'call', appointment: 'call', slot: 'call', calls: 'call', chat: 'call',
      job: 'hire', jobs: 'hire', hiring: 'hire', hired: 'hire', recruit: 'hire', recruiting: 'hire', recruiter: 'hire',
      vacancy: 'hire', opening: 'hire', openings: 'hire', opportunity: 'hire', opportunities: 'hire', employ: 'hire', employment: 'hire',
      available: 'avail', availability: 'avail', free: 'avail',
      internship: 'intern', internships: 'intern', interned: 'intern', interning: 'intern', trainee: 'intern',
      university: 'education', college: 'education', uni: 'education', degree: 'education', degrees: 'education',
      school: 'education', studied: 'education', study: 'education', studies: 'education', qualification: 'education',
      qualifications: 'education', academic: 'education', academics: 'education', educational: 'education',
      masters: 'mtech', master: 'mtech', postgraduate: 'mtech', pg: 'mtech', bachelors: 'bpharm', bachelor: 'bpharm', undergrad: 'bpharm',
      salary: 'salary', ctc: 'salary', compensation: 'salary', package: 'salary', lpa: 'salary', pay: 'salary', expectation: 'salary', expectations: 'salary', wage: 'salary',
      tools: 'tech', tool: 'tech', stack: 'tech', technologies: 'tech', technology: 'tech', framework: 'tech', frameworks: 'tech', techstack: 'tech',
      llms: 'llm', gpt: 'llm', chatgpt: 'llm', genai: 'llm', claude: 'llm', gemini: 'llm',
      eval: 'evaluation', evals: 'evaluation', evaluate: 'evaluation', evaluating: 'evaluation', evaluated: 'evaluation', evaluations: 'evaluation',
      assessing: 'evaluation', grading: 'grade', graded: 'grade', grader: 'grade',
      located: 'location', based: 'location', live: 'location', lives: 'location', living: 'location', city: 'location', country: 'location', stay: 'location', stays: 'location',
      relocate: 'relocate', relocation: 'relocate', relocating: 'relocate', move: 'relocate', shift: 'relocate',
      wfh: 'remote', hybrid: 'remote', onsite: 'remote',
      hi: 'hello', hii: 'hello', hiii: 'hello', hey: 'hello', heya: 'hello', yo: 'hello', namaste: 'hello', namaskar: 'hello',
      hola: 'hello', greetings: 'hello', sup: 'hello', helo: 'hello', hlo: 'hello', hellooo: 'hello', heyy: 'hello',
      thank: 'thanks', thx: 'thanks', ty: 'thanks', thankyou: 'thanks', cheers: 'thanks', appreciate: 'thanks', dhanyavad: 'thanks', shukriya: 'thanks',
      goodbye: 'bye', cya: 'bye', byee: 'bye', later: 'bye',
      pharma: 'pharmacy', pharmaceutical: 'pharmacy', drug: 'pharmacy', drugs: 'pharmacy', medicine: 'pharmacy', medicines: 'pharmacy',
      repo: 'github', repos: 'github', repository: 'github', repositories: 'github', sourcecode: 'github',
      hf: 'huggingface', chatbot: 'bot', robot: 'bot', assistant: 'bot',
      built: 'build', made: 'build', make: 'build', created: 'build', create: 'build', developed: 'build', develop: 'build',
      coding: 'code', programming: 'code', program: 'code', programmer: 'code', developer: 'code', software: 'code',
      certification: 'course', certifications: 'course', certificate: 'course', certificates: 'course', certified: 'course', courses: 'course',
      paper: 'publication', papers: 'publication', published: 'publication', publish: 'publication', research: 'publication', publications: 'publication', article: 'publication',
      jobhistory: 'experience', exp: 'experience', worked: 'work', working: 'work', works: 'work', career: 'experience', background: 'experience',
      company: 'employer', companies: 'employer', employer: 'employer', employers: 'employer', firm: 'employer',
      strength: 'strength', strengths: 'strength', hire: 'hire', why: 'why',
      age: 'personal', old: 'personal', born: 'personal', birthday: 'personal', married: 'personal', wife: 'personal', girlfriend: 'personal',
      religion: 'personal', caste: 'personal', family: 'personal', parents: 'personal', hobby: 'personal', hobbies: 'personal', marital: 'personal', gender: 'personal',
      mentor: 'lead', mentored: 'lead', mentoring: 'lead', leadership: 'lead', led: 'lead', leading: 'lead', managed: 'lead', manage: 'lead', management: 'lead', squadlead: 'lead',
      volunteer: 'volunteering', volunteered: 'volunteering', extracurricular: 'volunteering', event: 'volunteering', events: 'volunteering',
      thesis: 'thesis', dissertation: 'thesis', chitosan: 'thesis', film: 'thesis', films: 'thesis', vapour: 'thesis', vapor: 'thesis', piezoelectric: 'thesis', esp32: 'thesis',
      benchmark: 'benchmark', benchmarks: 'benchmark', clinsafe: 'clinsafebench',
      rag: 'rag', retrieval: 'rag', langchain: 'langchain', faiss: 'rag',
      dashboard: 'dashboard', dashboards: 'dashboard', powerbi: 'powerbi', dax: 'powerbi', visualization: 'dashboard', visualisation: 'dashboard',
      regulatory: 'regulatory', regulation: 'regulatory', regulations: 'regulatory', fda: 'regulatory', cdsco: 'regulatory', risk: 'risk', iso: 'iso14971',
      contacting: 'contact', reach: 'contact', reaching: 'contact', connect: 'contact', touch: 'contact', message: 'contact', msg: 'contact', dm: 'contact', email: 'email'
    },

    intents: [
      // ---------- Small talk ----------
      {
        id: 'greeting', label: 'Say hi',
        q: ['hi', 'hello', 'hey there', 'good morning', 'good evening', 'namaste'],
        k: { hello: 3, 'good morning': 3, 'good evening': 3, 'good afternoon': 3 },
        a: '<p>Hi! I can tell you about Rohan\'s experience, projects and skills, or help you get in touch. What would you like to know?</p>',
        chips: ['who', 'experience', 'projects', 'contact']
      },
      {
        id: 'howareyou', label: 'How are you?',
        q: ['how are you', 'how is it going'],
        k: { howareyou: 3, 'how is it going': 3, 'whats up': 2 },
        a: '<p>Doing well, thanks for asking. What would you like to know about Rohan?</p>',
        chips: ['who', 'experience', 'projects']
      },
      {
        id: 'thanks', label: 'Thanks',
        q: ['thanks', 'thank you', 'that helps', 'great thanks', 'awesome', 'cool'],
        k: { thanks: 3, helpful: 2, awesome: 1, great: 1, cool: 1, nice: 1, perfect: 1 },
        a: '<p>You\'re welcome. If you\'d like to talk to Rohan, the contact form reaches him directly.</p>',
        chips: ['contact', 'book']
      },
      {
        id: 'bye', label: 'Bye',
        q: ['bye', 'goodbye', 'see you'],
        k: { bye: 3, 'that is all': 2, 'thats all': 2, 'nothing else': 2 },
        a: '<p>Thanks for stopping by. If anything comes up later, email is the fastest way to reach Rohan.</p>',
        chips: ['contact']
      },
      {
        id: 'help', label: 'What can I ask?',
        q: ['what can you do', 'what can i ask', 'help', 'what do you know', 'options', 'menu'],
        k: { help: 3, 'what can you': 3, 'what can i ask': 3, 'what should i ask': 3, options: 2, menu: 2 },
        a: '<p>I know what\'s on this site. For example:</p><ul><li>What Rohan does now, and his past roles</li><li>His projects, such as ClinSafeBench and PayLens</li><li>Education, skills and registration</li><li>How to contact him or set up a call</li></ul>',
        chips: ['who', 'experience', 'projects', 'skills', 'contact']
      },
      {
        id: 'bot', label: 'Are you a bot?',
        q: ['are you a bot', 'are you human', 'are you real', 'is this ai', 'am i talking to rohan', 'are you rohan', 'are you chatgpt', 'who are you'],
        k: { bot: 3, 'are you human': 3, 'are you real': 3, 'are you rohan': 3, 'who are you': 3, 'what are you': 3, 'am i talking to': 3, 'talking to a': 2, 'is this ai': 3, 'are you ai': 3, 'are you an ai': 3, 'are you a llm': 3 },
        a: '<p>I\'m a scripted assistant, not Rohan and not a generative AI. Every answer is written in advance from this site, so I can\'t invent facts about him.</p><p>To reach the real Rohan, use the contact form.</p>',
        chips: ['contact', 'botbuilt', 'who']
      },
      {
        id: 'botbuilt', label: 'How was this assistant built?',
        topic: 'the assistant on your site',
        q: ['how were you built', 'how does this chatbot work', 'how did he make this bot', 'what powers this assistant'],
        k: { 'how were you': 3, 'how do you work': 3, 'how does this work': 2, 'who built you': 3, 'who made you': 3 },
        a: '<p>Rohan built me without an AI model, on purpose. Your question is matched against a fixed bank of written answers, with typo tolerance, synonyms and handling for edge cases. If nothing matches well enough, I say so instead of guessing.</p><p>It runs entirely in your browser, costs nothing, and is checked by a test set of questions with expected answers.</p>',
        chips: ['evaluation', 'clinsafebench']
      },

      // ---------- About ----------
      {
        id: 'who', label: 'Who is Rohan?', topic: 'your background',
        q: ['who is rohan', 'tell me about rohan', 'tell me about yourself', 'introduce yourself', 'about him', 'summary', 'give me an overview', 'what does he do', 'what does rohan do', 'profile', 'quick intro'],
        k: { 'who is': 3, 'tell me about yourself': 3, 'about him': 3, introduce: 3, intro: 2, introduction: 3, summary: 2, overview: 2, profile: 2, 'what does he do': 3, 'what do you do': 3, bio: 2, describe: 1 },
        a: '<p>Rohan Singh is a registered pharmacist with an M.Tech in Clinical Engineering from IIT Madras. He works where clinical context meets AI systems.</p><p>He grades model answers against written rubrics, builds evaluation tasks with known answers, and turns what clinicians tell him into specifications. He\'s based in New Delhi and open to roles in healthcare AI, evaluation and product.</p>',
        chips: ['current', 'experience', 'projects', 'contact'],
        cta: true
      },
      {
        id: 'whyhire', label: 'Why work with Rohan?', topic: 'working together',
        q: ['why should we hire him', 'what makes him a good fit', 'what are his strengths', 'why rohan', 'what is he best at', 'what sets him apart', 'is he good'],
        k: { strength: 3, 'why should': 3, 'good fit': 3, 'best at': 3, 'sets him apart': 3, unique: 2, 'why hire': 3, 'why rohan': 3, good: 1, fit: 2 },
        a: '<p>Going by what\'s on this site, three things:</p><ul><li><strong>Clinical grounding.</strong> Registered pharmacist, M.Tech in Clinical Engineering, and hospital rotations at CMC Vellore and SCTIMST.</li><li><strong>Hands-on AI evaluation.</strong> 300+ model-output reviews at Outlier, healthcare benchmark tasks for Caudal AI, and his own benchmark, ClinSafeBench.</li><li><strong>He builds his own tooling.</strong> Python, Inspect AI, LangChain. He also led a squad of 18 contributors.</li></ul>',
        chips: ['evaluation', 'clinsafebench', 'lead'],
        cta: true
      },
      {
        id: 'passion', label: 'What is he interested in?', topic: 'healthcare AI',
        q: ['what is he passionate about', 'what are his interests', 'what kind of work does he want', 'what field', 'what domain', 'career goals'],
        k: { passion: 3, passionate: 3, interest: 2, interested: 2, goal: 2, goals: 2, aspiration: 2, domain: 2, field: 2, medtech: 3, 'healthcare ai': 3 },
        a: '<p>Rohan is most interested in MedTech product development and healthcare AI, work where clinical grounding and AI fluency both matter. His common thread is judging whether answers are correct in high-stakes domains.</p>',
        chips: ['evaluation', 'hiring', 'projects'],
        cta: true
      },

      // ---------- Experience ----------
      {
        id: 'experience', label: 'His experience', topic: 'your experience',
        q: ['what is his experience', 'work experience', 'where has he worked', 'past roles', 'job history', 'employment history', 'how many years of experience', 'previous companies', 'tell me about his career', 'professional background'],
        k: { experience: 3, employer: 2, 'worked at': 3, 'where has he worked': 3, 'past roles': 3, history: 2, career: 2, years: 2, previous: 2, roles: 2, work: 1 },
        a: '<p>Rohan\'s roles, newest first:</p><ul><li><strong>AI Quality Assurance Contributor</strong>, Outlier (Scale AI). Jun 2025 to now</li><li><strong>Healthcare Benchmark Task Author</strong>, Caudal AI, freelance. Aug to Sep 2026</li><li><strong>Power BI Intern</strong>, Celebal Technologies. Jun to Aug 2025</li><li><strong>Clinical Intern</strong>, SCTIMST. Aug to Nov 2024</li><li><strong>Clinical Engineering Intern</strong>, CMC Vellore. Jan to Jun 2024</li><li><strong>Hospital Pharmacy Intern</strong>, Rajiv Gandhi Super Speciality Hospital. Jun to Jul 2022</li></ul>',
        chips: ['current', 'caudal', 'clinical', 'goto:#experience|See the Experience section'],
        cta: true
      },
      {
        id: 'current', label: 'What he does now', topic: 'your work at Outlier',
        q: ['what is he doing now', 'current job', 'where does he work now', 'current role', 'present company', 'outlier', 'scale ai', 'what does he do at outlier', 'inqa'],
        k: { outlier: 3, inqa: 3, 'current job': 3, 'current role': 3, 'current company': 3, scale: 3, 'job at scale': 3, current: 2, currently: 2, now: 1, present: 2, 'right now': 2, 'at the moment': 2, rlhf: 2, sft: 2 },
        a: '<p>Since June 2025 Rohan has been an <strong>AI Quality Assurance Contributor at Outlier (Scale AI)</strong>, part of the INQA program. He works mostly on the quality side of frontier model research across coding, fintech and healthtech, supporting RLHF and SFT workflows.</p><ul><li>Reviewed model output on 300+ tasks in finance, coding, STEM and healthtech</li><li>Classifies failures by type (factual, reasoning, tool use) against rubrics, and writes criteria other reviewers can apply the same way</li><li>Wrote multi-step tasks for a simulated accounting firm with 12 connected business systems</li><li>Squad Lead on an SFT project, May to Jun 2026, mentoring 18 contributors</li></ul>',
        chips: ['lead', 'caudal', 'evaluation'],
        cta: true
      },
      {
        id: 'lead', label: 'Leadership', topic: 'your leadership experience',
        q: ['has he led a team', 'leadership experience', 'has he managed people', 'squad lead', 'mentoring', 'team lead experience'],
        k: { lead: 3, team: 1, people: 1, trained: 2, onboarded: 2, mentor: 3 },
        a: '<ul><li><strong>Squad Lead at Outlier</strong>, May to Jun 2026, on a supervised fine-tuning project. He onboarded, trained and mentored 18 contributors through live sessions and reviews. All 18 kept quality ratings of 4.5 or higher.</li><li><strong>Unmet needs project at SCTIMST.</strong> He led a team of four through interviews and floor observation, finding 30+ validated clinical needs.</li><li><strong>Fabricate 2025, IIT Madras.</strong> Logistics and speaker coordination.</li></ul>',
        chips: ['current', 'unmetneeds'],
        cta: true
      },
      {
        id: 'caudal', label: 'Caudal AI work', topic: 'your benchmark work at Caudal AI',
        q: ['caudal ai', 'what did he do at caudal', 'benchmark task author', 'freelance work', 'healthcare benchmark tasks'],
        k: { caudal: 3, freelance: 2, 'task author': 3, 'benchmark task': 3, authoring: 2 },
        a: '<p><strong>Healthcare Benchmark Task Author, Caudal AI</strong> (freelance, Aug to Sep 2026).</p><ul><li>Wrote expert-level tasks testing whether AI models can do real hospital work: pharmacy, clinical engineering, facility design, hospital operations and health information management</li><li>Each task came with realistic input data, a spreadsheet reference answer built on live formulas, and a weighted rubric for scoring model output</li><li>Built Python tooling that generates the input data and checks that every stated figure can be recomputed from the files</li></ul>',
        chips: ['clinsafebench', 'evaluation', 'current'],
        cta: true
      },
      {
        id: 'celebal', label: 'Power BI internship', topic: 'your Power BI work',
        q: ['celebal technologies', 'power bi internship', 'what did he do at celebal', 'data internship'],
        k: { celebal: 3, 'power bi intern': 3, powerbi: 2 },
        a: '<p><strong>Power BI Intern, Celebal Technologies</strong> (remote, Jun to Aug 2025). During an 8-week program on DAX, ETL and data modelling, he built a product performance and sustainability dashboard for two industrial product lines, with profit-score and quality KPIs, drill-throughs and a mobile layout.</p>',
        chips: ['dataskills', 'device', 'experience']
      },
      {
        id: 'clinical', label: 'Clinical experience', topic: 'your clinical experience',
        q: ['clinical experience', 'hospital experience', 'has he worked in a hospital', 'clinical internships', 'clinical rotations', 'healthcare experience'],
        k: { 'clinical experience': 3, 'work in healthcare': 3, 'work in a hospital': 3, clinical: 2, hospital: 2, hospitals: 2, rotation: 3, rotations: 3, healthcare: 1, 'worked in a hospital': 3 },
        a: '<ul><li><strong>SCTIMST, Thiruvananthapuram</strong>, Clinical Intern (Aug to Nov 2024). Coursework, lab work and clinical rotations in medical device technology management.</li><li><strong>CMC Vellore</strong>, Clinical Engineering Intern (Jan to Jun 2024). Observed primary and community health centres and built a low back pain tracking app.</li><li><strong>Rajiv Gandhi Super Speciality Hospital, Delhi</strong>, Hospital Pharmacy Intern (Jun to Jul 2022). Dispensing, adverse drug reaction reporting, patient counselling.</li></ul>',
        chips: ['sctimst', 'cmc', 'pharmintern'],
        cta: true
      },
      {
        id: 'sctimst', label: 'SCTIMST internship', topic: 'your SCTIMST internship',
        q: ['sctimst', 'sree chitra internship', 'trivandrum', 'thiruvananthapuram'],
        k: { sctimst: 3, trivandrum: 3, thiruvananthapuram: 3, chitra: 3 },
        a: '<p><strong>Clinical Intern, SCTIMST, Thiruvananthapuram</strong> (Aug to Nov 2024). A semester of coursework, lab work and clinical rotations in medical device technology management.</p><ul><li>ISO 14971 risk analysis for a glucometer</li><li>The unmet needs project: led a team of four and found 30+ validated clinical needs</li><li>Lab work on gene delivery and wound healing</li></ul>',
        chips: ['unmetneeds', 'regulatory', 'clinical']
      },
      {
        id: 'cmc', label: 'CMC Vellore internship', topic: 'your CMC Vellore internship',
        q: ['cmc vellore', 'christian medical college', 'vellore internship'],
        k: { cmc: 3, vellore: 3, 'rehab mela': 3 },
        a: '<p><strong>Clinical Engineering Intern, CMC Vellore</strong> (Jan to Jun 2024).</p><ul><li>Observed primary and community health centres to see how devices hold up in low-resource settings</li><li>Built the low back pain tracking app</li><li>Volunteered at the Rehab Mela</li></ul>',
        chips: ['lbpapp', 'clinical']
      },
      {
        id: 'pharmintern', label: 'Hospital pharmacy internship', topic: 'your pharmacy experience',
        q: ['hospital pharmacy internship', 'rajiv gandhi hospital', 'pharmacy experience', 'has he worked as a pharmacist'],
        k: { 'rajiv gandhi': 3, 'experience in pharmacy': 3, pharmacy: 1, 'pharmacy intern': 3, dispensing: 3, prescription: 2, prescriptions: 2, counselling: 2, 'pharmacy experience': 3 },
        a: '<p><strong>Hospital Pharmacy Intern, Rajiv Gandhi Super Speciality Hospital, Delhi</strong> (Jun to Jul 2022). Dispensing, record keeping, adverse drug reaction reporting and patient counselling. He flagged more than 10 invalid prescriptions.</p>',
        chips: ['pharmacist', 'clinical']
      },
      {
        id: 'earlier', label: 'Earlier roles', topic: 'your earlier roles',
        q: ['earlier roles', 'viral fission', 'medtoureasy', 'first job', 'student jobs', 'youth ambassador'],
        k: { earlier: 2, 'viral fission': 3, viral: 2, fission: 2, medtoureasy: 3, ambassador: 3, 'first job': 3 },
        a: '<ul><li><strong>Youth Ambassador, Viral Fission</strong> (Nov 2021 to Jan 2023). Campus campaigns for brands including Spotify and Fastrack.</li><li><strong>Business Analyst, MedTourEasy</strong> (Mar 2021). Dashboards to track KPIs.</li></ul>',
        chips: ['experience']
      },

      // ---------- AI evaluation ----------
      {
        id: 'evaluation', label: 'AI evaluation work', topic: 'your AI evaluation work',
        q: ['what ai evaluation work has he done', 'llm evaluation', 'how does he evaluate models', 'rubrics', 'rlhf experience', 'model grading', 'what is ai evaluation', 'ai experience', 'ai safety', 'red teaming'],
        k: { evaluation: 3, rubric: 3, grade: 2, judge: 2, rlhf: 3, sft: 3, llm: 2, ai: 1, 'golden answer': 3, 'fine tuning': 5, finetuning: 5, 'fine tune': 5, failure: 2, 'failure analysis': 3, hallucination: 2, safety: 2, 'red team': 2 },
        a: '<p>AI evaluation is Rohan\'s main focus:</p><ul><li><strong>Outlier (Scale AI)</strong>: reviewed 300+ model outputs, classifying failures as factual, reasoning or tool use against rubrics, for RLHF and SFT</li><li><strong>Caudal AI</strong>: wrote healthcare benchmark tasks with live-formula reference answers and weighted rubrics</li><li><strong>ClinSafeBench</strong>: his own benchmark where code checks every number and an LLM judge from a different model family scores the reasoning</li><li><strong>PayLens</strong>: an evaluation harness that reruns 20 questions after every change</li></ul>',
        chips: ['clinsafebench', 'current', 'caudal'],
        cta: true
      },

      // ---------- Projects ----------
      {
        id: 'projects', label: 'His projects', topic: 'your projects',
        q: ['what projects has he done', 'show me his projects', 'portfolio projects', 'what has he built', 'side projects', 'personal projects', 'work samples', 'best project'],
        k: { project: 3, build: 2, portfolio: 2, 'side project': 3, samples: 2, showcase: 2 },
        a: '<p>Main projects:</p><ul><li><strong>ClinSafeBench</strong>: a benchmark of high-stakes hospital tasks for language models</li><li><strong>PayLens</strong>: a RAG assistant for Indian payment fees, with its own evaluation harness</li><li><strong>Device lifecycle and risk platform</strong>: a Power BI and Figma prototype for hospital biomedical teams</li><li><strong>Vapour-responsive chitosan films</strong>: his M.Tech thesis</li><li><strong>Unmet needs in hospitals</strong> and a <strong>low back pain tracking app</strong> from his clinical internships</li></ul>',
        chips: ['clinsafebench', 'paylens', 'device', 'shortprojects', 'goto:#work|See the Work section'],
        cta: true
      },
      {
        id: 'clinsafebench', label: 'ClinSafeBench', topic: 'ClinSafeBench',
        q: ['clinsafebench', 'tell me about clinsafebench', 'his benchmark', 'medical ai benchmark', 'which models did he test', 'benchmark results', 'dabigatran'],
        k: { clinsafebench: 4, benchmark: 2, 'inspectai': 3, dabigatran: 3, 'eu mdr': 2, mdr: 2, qwen: 3, llama: 3, 'gpt oss': 3, sonnet: 3, models: 1 },
        a: '<p><strong>ClinSafeBench</strong> (personal project, Oct 2026 to now) tests language models on hospital work where a confident wrong answer harms a patient: renal dose checks, drug-label conflicts, equipment maintenance planning, and device risk and regulatory classification under ISO 14971, EU MDR and India MDR.</p><ul><li>16 tasks whose answer keys are computed by code and checked against FDA labels, EU MDR Annex VIII, MDCG guidance and CDSCO lists</li><li>Graded on Inspect AI: code checks numbers, dates and device classes, an LLM judge scores the reasoning, and unsafe advice fails the task outright</li><li>Results: Claude Sonnet 5.5 scored 98%, Qwen 3.8 27B 77%, gpt-oss-120b 72%, Llama 3.1 8B 20%</li></ul><p><a href="https://rxrohans.github.io/clinsafebench/" target="_blank" rel="noopener">Open the benchmark</a> · <a href="https://github.com/Rxrohans/clinsafebench" target="_blank" rel="noopener">Source</a></p>',
        more: '<p>Two findings stood out: Qwen 3.8 recommended an unsafe dabigatran dose, and gpt-oss-120b got half of the EU device classes wrong. Rohan checked the LLM judge against his own blind labels and a five-model jury. Built with Python, Inspect AI, Pydantic, FHIR R4, JSON Schema and GitHub Actions.</p>',
        chips: ['evaluation', 'paylens', 'projects'],
        cta: true
      },
      {
        id: 'paylens', label: 'PayLens', topic: 'PayLens',
        q: ['paylens', 'tell me about paylens', 'rag project', 'payment fees assistant', 'upi chatbot', 'langchain project', 'has he built a rag system'],
        k: { paylens: 4, rag: 3, upi: 3, payment: 3, payments: 3, fee: 2, fees: 2, fintech: 2, langchain: 2, gateway: 2 },
        a: '<p><strong>PayLens</strong> (2025) answers questions about Indian payment fees, from card and UPI charges to gateway pricing. It retrieves from a knowledge base of 150+ fee-rule chunks and adds live search when the base has no answer.</p><ul><li>An evaluation harness reruns 20 benchmark questions after every change, scoring context coverage, faithfulness and relevancy</li><li>Packaged with Docker and deployed on Hugging Face Spaces</li></ul><p>Stack: Python, LangChain, FAISS, Sentence Transformers, Streamlit, Docker. <a href="https://huggingface.co/spaces/Rxrohans/PayLens-Dev" target="_blank" rel="noopener">Open the live demo</a></p>',
        chips: ['clinsafebench', 'aibuild', 'projects'],
        cta: true
      },
      {
        id: 'device', label: 'Device risk platform', topic: 'the device lifecycle and risk platform',
        q: ['device lifecycle platform', 'medical device risk dashboard', 'biomedical maintenance dashboard', 'power bi project', 'figma prototype', 'equipment maintenance'],
        k: { device: 2, lifecycle: 3, biomedical: 3, maintenance: 2, figma: 2, prototype: 2, dashboard: 2, equipment: 2, 'risk platform': 3 },
        a: '<p><strong>Device lifecycle and risk platform</strong> (Jan to Apr 2025), a prototype for hospital biomedical teams. It scores risk across the device register and shows only what is overdue or due soon.</p><ul><li>Mapped four users: biomedical engineer, nurse supervisor, pharmacist and hospital administrator</li><li>Wireframed their flows in Figma and built the Power BI dashboard on simulated data, based on workflows he saw at CMC Vellore and SCTIMST</li></ul><p><a href="Assets/healthcare_analytics_project.html">Project notes</a> · <a href="https://github.com/Rxrohans/Healthcare_Analytics_Project" target="_blank" rel="noopener">Source</a></p>',
        chips: ['dataskills', 'productskills', 'projects']
      },
      {
        id: 'thesis', label: 'M.Tech thesis', topic: 'your M.Tech thesis',
        q: ['mtech thesis', 'what was his thesis', 'chitosan films', 'vapour responsive', 'materials research', 'sensor prototype', 'esp32'],
        k: { thesis: 4, chitosan: 3, barium: 3, titanate: 3, sensor: 2, materials: 2, biomaterial: 2, actuator: 2, switch: 1 },
        a: '<p><strong>Vapour-responsive chitosan films</strong>, M.Tech thesis at IIT Madras (Dec 2024 to May 2025). Chitosan films that bend when exposed to water vapour, tested with and without a barium titanate filler, plus a small switch that uses the bending to close a circuit.</p><ul><li>Cut fabrication effort by 70% over repeated rounds of process changes</li><li>Built a sensor prototype on an ESP32 that streams readings in real time</li><li>Presented as a poster at Fabricate 2025, IIT Madras</li></ul><p><a href="Assets/MTech.html">Project notes</a> · <a href="Assets/Rohan_Fabricate_Poster.pdf" target="_blank" rel="noopener">Poster (PDF)</a></p>',
        chips: ['publication', 'mtech', 'projects']
      },
      {
        id: 'unmetneeds', label: 'Unmet needs project', topic: 'the unmet needs project',
        q: ['unmet needs project', 'needs finding', 'ecg monitor', 'clinical needs'],
        k: { unmetneed: 4, needs: 2, ecg: 3, 'needs finding': 3, specification: 2 },
        a: '<p><strong>Unmet needs in hospitals</strong> (SCTIMST, Aug to Nov 2024). Rohan led a team of four through interviews and floor observation across hospital departments. They found and validated 30+ unmet clinical needs, screened them with a weighted matrix, and wrote a technical specification for a wireless 12-lead ECG monitor.</p>',
        chips: ['productskills', 'sctimst', 'projects']
      },
      {
        id: 'lbpapp', label: 'Back pain app', topic: 'the low back pain app',
        q: ['low back pain app', 'android app', 'kotlin app', 'mobile app', 'has he built an app'],
        k: { lbp: 4, android: 3, kotlin: 3, app: 2, 'mobile app': 3, sqlite: 2 },
        a: '<p><strong>Low back pain tracking app</strong> (CMC Vellore, Jan to Jun 2024). An Android app where a person logs back pain in the morning, afternoon and evening, next to sleep, medication, work and activity, so the pattern can be reviewed later.</p><ul><li>He wrote the user stories and built it in Kotlin, with data sent to Google Sheets through Apps Script and kept offline in SQLite</li><li>Installed on 10 people\'s phones to test feasibility, bugs and performance</li></ul><p><a href="Assets/app_project.html">Project notes</a> · <a href="https://github.com/Rxrohans/App-Project" target="_blank" rel="noopener">Source</a></p>',
        chips: ['cmc', 'projects']
      },
      {
        id: 'shortprojects', label: 'Smaller projects', topic: 'your smaller projects',
        q: ['other projects', 'smaller projects', 'lab work', 'short term projects', 'ev analysis', 'glucometer', 'ar app', 'speech annotation', 'oscilloscope'],
        k: { electricvehicle: 3, glucometer: 3, nanoplex: 3, wound: 3, oscilloscope: 3, unity: 3, arcore: 3, augmented: 2, neurorehabilitation: 3, annotation: 3, bhashini: 3, speech: 2, lab: 2, 'other projects': 3, 'short term': 3, smaller: 2 },
        a: '<ul><li><strong>EV operations analysis</strong> (2025): 154,000+ GPS and battery records from 1,200+ vehicles, five operating zones</li><li><strong>Glucometer risk analysis</strong> (2024): ISO 14971 hazard analysis with SCTIMST regulatory affairs</li><li><strong>Nanoplexes for gene delivery</strong> and a <strong>wound-healing assay</strong> (2024), SCTIMST labs</li><li><strong>Oscilloscope plotting tool</strong> (2024), a Streamlit app</li><li><strong>AR distance measurement</strong> (2024), Unity and ARCore</li><li><strong>Neurorehabilitation device launch plan</strong> (2024)</li><li><strong>Speech corpus annotation</strong> (2023): 3,800+ audio files for Bhashini</li></ul>',
        chips: ['projects', 'goto:#work|See the Work section']
      },

      // ---------- Education and credentials ----------
      {
        id: 'education', label: 'Education', topic: 'your education',
        q: ['education', 'where did he study', 'what degrees does he have', 'qualifications', 'which college', 'academic background', 'cgpa'],
        k: { education: 3, cgpa: 3, gpa: 3, grades: 2, graduate: 2, graduated: 2, iitm: 2 },
        a: '<ul><li><strong>M.Tech, Clinical Engineering</strong>, IIT Madras, run jointly with CMC Vellore and SCTIMST. 2023 to 2025, CGPA 8.38</li><li><strong>Bachelor of Pharmacy</strong>, Delhi Institute of Pharmaceutical Sciences and Research (DIPSAR). 2019 to 2023, CGPA 7.68</li></ul><p>He is also a Registered Pharmacist with the Delhi Pharmacy Council (2026).</p>',
        chips: ['mtech', 'courses', 'pharmacist'],
        cta: true
      },
      {
        id: 'mtech', label: 'M.Tech at IIT Madras', topic: 'your M.Tech',
        q: ['mtech', 'iit madras', 'clinical engineering degree', 'what is clinical engineering'],
        k: { mtech: 3, iitm: 3, 'clinical engineering': 3, iit: 2 },
        a: '<p>Rohan did an <strong>M.Tech in Clinical Engineering at IIT Madras</strong> (2023 to 2025, CGPA 8.38). The programme is run jointly with CMC Vellore and SCTIMST, so it included time inside real clinical settings, with projects in product development, risk assessment, biomaterials and app development.</p>',
        chips: ['thesis', 'clinical', 'education']
      },
      {
        id: 'bpharm', label: 'B.Pharm', topic: 'your pharmacy degree',
        q: ['bpharm', 'dipsar', 'pharmacy degree', 'delhi institute of pharmaceutical sciences'],
        k: { bpharm: 3, dipsar: 3, 'pharmacy degree': 3 },
        a: '<p><strong>Bachelor of Pharmacy</strong> from the Delhi Institute of Pharmaceutical Sciences and Research (DIPSAR), 2019 to 2023, CGPA 7.68. It gave him a foundation in pharmacy and regulation.</p>',
        chips: ['pharmacist', 'pharmintern', 'education']
      },
      {
        id: 'pharmacist', label: 'Pharmacist registration', topic: 'your pharmacist registration',
        q: ['is he a pharmacist', 'registered pharmacist', 'pharmacy license', 'pharmacy council'],
        k: { pharmacist: 3, registered: 2, registration: 2, license: 3, licence: 3, licensed: 3, council: 3 },
        a: '<p>Yes. Rohan is a <strong>Registered Pharmacist</strong> with the Delhi Pharmacy Council (2026), with a B.Pharm from DIPSAR and hospital pharmacy experience.</p>',
        chips: ['bpharm', 'pharmintern']
      },
      {
        id: 'publication', label: 'Publication', topic: 'your publication',
        q: ['publications', 'has he published', 'research papers', 'piezoelectric paper'],
        k: { publication: 3, piezoelectric: 3, journal: 2 },
        a: '<p>Publication: <em>Advances in piezoelectric biopolymer materials for high-performance biomedical sensing and actuation</em>. His M.Tech thesis on vapour-responsive chitosan films was also presented as a poster at Fabricate 2025, IIT Madras.</p>',
        chips: ['thesis']
      },
      {
        id: 'courses', label: 'Courses and certificates', topic: 'your courses',
        q: ['certifications', 'courses', 'online courses', 'mckinsey forward', 'google ai essentials', 'ibm python'],
        k: { course: 3, mckinsey: 3, coursera: 3, ibm: 3, 'google ai': 3, essentials: 2 },
        a: '<ul><li>McKinsey Forward Program, McKinsey and Company</li><li>Python for Data Science, AI and Development, IBM on Coursera</li><li>Google AI Essentials, Google</li></ul>',
        chips: ['skills', 'volunteering']
      },
      {
        id: 'volunteering', label: 'Volunteering', topic: 'your volunteering',
        q: ['volunteering', 'extracurricular activities', 'fabricate', 'rehab mela'],
        k: { volunteering: 3, fabricate: 3, 'rehab mela': 3, extracurricular: 3 },
        a: '<ul><li><strong>Fabricate 2025, IIT Madras</strong>: logistics and speaker coordination, and he presented his thesis poster there</li><li><strong>Rehab Mela</strong>: volunteered during his CMC Vellore internship</li><li><strong>Viral Fission</strong>: youth ambassador running campus campaigns (2021 to 2023)</li></ul>',
        chips: ['lead', 'courses']
      },

      // ---------- Skills ----------
      {
        id: 'skills', label: 'His skills', topic: 'your skills',
        q: ['what are his skills', 'skill set', 'what tools does he use', 'tech stack', 'what technologies does he know', 'core competencies', 'expertise'],
        k: { skill: 3, skills: 3, tech: 3, expertise: 3, competencies: 3, competency: 3, proficient: 2, capabilities: 2 },
        a: '<ul><li><strong>Evaluation</strong>: rubric design, failure analysis, LLM evaluation, SFT and RLHF workflows, golden answers</li><li><strong>Data</strong>: Python (Pandas, NumPy, scikit-learn), SQL, Power BI, Excel modelling</li><li><strong>Building</strong>: LangChain, FAISS, Streamlit, Docker, Kotlin, Git, Claude Code, Cursor</li><li><strong>Clinical and product</strong>: needs finding, requirements, user stories, Figma, ISO 14971</li></ul>',
        chips: ['evaluation', 'codeskills', 'regulatory'],
        cta: true
      },
      {
        id: 'codeskills', label: 'Programming', topic: 'your technical skills',
        q: ['does he know python', 'can he code', 'programming languages', 'sql', 'is he a developer', 'machine learning skills'],
        k: { code: 3, python: 3, sql: 3, pandas: 3, numpy: 3, sklearn: 3, 'scikit learn': 3, ml: 2, kotlin: 2, docker: 2, git: 2, pydantic: 2 },
        a: '<p>Yes. Python is his main language (Pandas, NumPy, scikit-learn, Pydantic), plus SQL. He has also built in Kotlin (an Android app), used Docker and Git, and works with Claude Code and Cursor.</p><p>Examples: Python tooling for Caudal AI benchmark tasks, ClinSafeBench on Inspect AI, and PayLens with LangChain and FAISS.</p>',
        chips: ['aibuild', 'clinsafebench', 'skills']
      },
      {
        id: 'aibuild', label: 'Building with LLMs', topic: 'your LLM projects',
        q: ['has he built llm apps', 'langchain experience', 'rag experience', 'vector database', 'prompt engineering', 'genai experience'],
        k: { llm: 2, rag: 3, langchain: 3, faiss: 3, vector: 2, embeddings: 2, prompt: 2, 'prompt engineering': 3, streamlit: 2, agents: 1 },
        a: '<ul><li><strong>PayLens</strong>: a RAG assistant on LangChain, FAISS and Sentence Transformers, with live search fallback, deployed on Hugging Face Spaces</li><li><strong>ClinSafeBench</strong>: evaluation on Inspect AI, with an LLM judge checked against his own blind labels</li></ul>',
        chips: ['paylens', 'clinsafebench', 'evaluation']
      },
      {
        id: 'dataskills', label: 'Data and Power BI', topic: 'your data work',
        q: ['power bi skills', 'data analysis', 'dashboards', 'excel', 'data analyst', 'analytics experience'],
        k: { powerbi: 3, dashboard: 3, excel: 3, analytics: 3, analysis: 2, analyst: 3, data: 2, kpi: 2, dax: 3 },
        a: '<ul><li><strong>Power BI Intern, Celebal Technologies</strong>: product performance and sustainability dashboard with KPIs and drill-throughs</li><li><strong>Device lifecycle platform</strong>: Power BI dashboard on simulated hospital device data</li><li><strong>EV operations analysis</strong>: 154,000+ GPS and battery records, five operating zones</li></ul><p>Tools: Python, SQL, Power BI, Excel modelling.</p>',
        chips: ['celebal', 'device', 'skills']
      },
      {
        id: 'regulatory', label: 'Regulatory and risk', topic: 'your regulatory and risk work',
        q: ['regulatory experience', 'iso 14971', 'medical device regulation', 'risk management', 'eu mdr', 'cdsco', 'fda'],
        k: { regulatory: 3, iso14971: 3, risk: 2, mdr: 3, hazard: 2, compliance: 2, 'medical device': 2, fhir: 2 },
        a: '<ul><li>ISO 14971 risk analysis for a glucometer with the Division of Regulatory Affairs, SCTIMST</li><li>ClinSafeBench tasks on device risk and regulatory classification under ISO 14971, EU MDR and India MDR, checked against FDA labels, EU MDR Annex VIII, MDCG guidance and CDSCO lists</li><li>A regulatory route and go-to-market plan for a neurorehabilitation device</li></ul>',
        chips: ['clinsafebench', 'productskills']
      },
      {
        id: 'productskills', label: 'Product skills', topic: 'your product work',
        q: ['product management', 'product skills', 'requirements', 'user stories', 'figma', 'product manager', 'ux'],
        k: { product: 3, requirements: 3, 'user stories': 3, figma: 3, ux: 2, 'product manager': 3, pm: 2, wireframe: 2, wireframes: 2, stakeholder: 2 },
        a: '<p>Rohan turns what clinicians tell him into specifications:</p><ul><li>Needs finding: 30+ validated clinical needs and a spec for a wireless 12-lead ECG monitor</li><li>User mapping and Figma wireframes for the device lifecycle platform</li><li>User stories for the low back pain app</li><li>Business model, go-to-market and regulatory route for a neurorehabilitation device</li></ul>',
        chips: ['unmetneeds', 'device', 'hiring']
      },
      {
        id: 'skillcheck', label: 'His skills', topic: 'your skills',
        q: ['does he know', 'is he familiar with', 'has he used', 'experience with'],
        k: { 'does he know': 3, 'do you know': 2, 'familiar with': 3, 'has he used': 3, 'experience with': 3, 'worked with': 2, 'can he use': 3 },
        a: '<p>I can\'t confirm that from this site. Here is what Rohan lists:</p><ul><li><strong>Evaluation</strong>: rubric design, failure analysis, LLM evaluation, SFT and RLHF</li><li><strong>Data</strong>: Python, SQL, Power BI, Excel</li><li><strong>Building</strong>: LangChain, FAISS, Streamlit, Docker, Kotlin, Git</li><li><strong>Clinical and product</strong>: needs finding, requirements, Figma, ISO 14971</li></ul><p>For anything else, ask him directly.</p>',
        chips: ['contact', 'skills']
      },

      // ---------- Hiring and logistics ----------
      {
        id: 'hiring', label: 'Is he open to roles?', topic: 'a role',
        q: ['is he looking for a job', 'is he open to work', 'is he available', 'can we hire him', 'what roles is he looking for', 'open to opportunities', 'job opening', 'we are hiring'],
        k: { hire: 3, avail: 3, 'open to': 3, 'looking for': 2, position: 2, interview: 2, role: 1, roles: 2 },
        a: '<p>Yes. Rohan is open to roles in <strong>healthcare AI, evaluation and product</strong>. The best next step is to send him a short message about the role. He replies by email.</p>',
        chips: ['contact', 'book', 'whyhire'],
        cta: true
      },
      {
        id: 'freelance', label: 'Freelance work', topic: 'a freelance project',
        q: ['does he do freelance', 'contract work', 'consulting', 'part time', 'can he help with a project'],
        k: { freelance: 3, contract: 3, consulting: 3, consultant: 3, 'part time': 3, gig: 2, project: 1 },
        a: '<p>He has done freelance work before, as a Healthcare Benchmark Task Author for Caudal AI. For a new freelance or contract project, send him a short message with the scope and timeline.</p>',
        chips: ['contact', 'caudal']
      },
      {
        id: 'location', label: 'Where is he based?', topic: 'location and work setup',
        q: ['where is he based', 'where does he live', 'location', 'which city', 'is he open to remote work', 'will he relocate', 'time zone'],
        k: { location: 3, 'where is he from': 3, 'where are you from': 3, hometown: 3, relocate: 3, remote: 3, 'time zone': 3, timezone: 3, delhi: 3, india: 2, onsite: 2, visa: 2 },
        a: '<p>Rohan is based in <strong>New Delhi, India</strong>. His current role at Outlier is remote. For relocation, visas or on-site arrangements, ask him directly.</p>',
        chips: ['contact', 'hiring']
      },
      {
        id: 'salary', label: 'Salary expectations', topic: 'compensation',
        q: ['what is his expected salary', 'salary expectations', 'what are his rates', 'how much does he charge', 'current ctc'],
        k: { salary: 4, rates: 2, charge: 2, 'how much': 2, cost: 2 },
        a: '<p>That isn\'t on the site, and Rohan prefers to discuss it directly. Send him a message with the role and range you have in mind.</p>',
        chips: ['contact', 'book']
      },
      {
        id: 'notice', label: 'When can he start?', topic: 'start dates',
        q: ['notice period', 'when can he join', 'when can he start', 'how soon can he start', 'joining'],
        k: { notice: 4, join: 2, joining: 3, 'how soon': 3, 'when can he': 3, start: 2 },
        a: '<p>That isn\'t on the site, so I won\'t guess. Rohan can confirm his start date and notice period directly.</p>',
        chips: ['contact', 'book']
      },
      {
        id: 'personal', label: 'Personal details', topic: '',
        q: ['how old is he', 'is he married', 'his religion', 'hobbies', 'family'],
        k: { personal: 4 },
        a: '<p>I only cover Rohan\'s professional profile. If something matters for a role, ask him directly.</p>',
        chips: ['who', 'contact']
      },

      // ---------- Contact ----------
      {
        id: 'contact', label: 'Contact Rohan', topic: '',
        q: ['how can i contact him', 'how to reach rohan', 'get in touch', 'send him a message', 'contact details', 'i want to talk to him', 'connect with him'],
        k: { contact: 4, 'get in touch': 4, 'talk to': 2, 'speak to': 2, 'speak with': 2, 'talk with': 2 },
        a: '<p>Email is the fastest way to reach Rohan. You can also use the contact form on this page, and he\'ll reply by email.</p>',
        chips: ['contact', 'book', 'email', 'linkedin']
      },
      {
        id: 'book', label: 'Book a quick call', topic: '',
        q: ['book a call', 'schedule a call', 'can we have a call', 'set up a meeting', 'quick call', 'video call', 'hop on a call'],
        k: { call: 4, book: 2, schedule: 3, interview: 2 },
        a: '<p>Happy to set that up. Send Rohan a short note with a few times that work for you, and he\'ll confirm by email.</p>',
        chips: ['book', 'contact']
      },
      {
        id: 'email', label: 'Email address', topic: '',
        q: ['what is his email', 'email address', 'can i email him'],
        k: { email: 4 },
        a: '<p>His email is <a href="mailto:rohans.dmvt@gmail.com">rohans.dmvt@gmail.com</a>. It\'s the fastest way to reach him.</p>',
        chips: ['contact', 'linkedin']
      },
      {
        id: 'phone', label: 'Phone number', topic: '',
        q: ['what is his phone number', 'whatsapp number', 'can i call him', 'mobile'],
        k: { phone: 4 },
        a: '<p>His phone number isn\'t shared here. Email or the contact form works best. If you\'d like a call, ask for one in your message and he\'ll share details.</p>',
        chips: ['contact', 'book', 'email']
      },
      {
        id: 'linkedin', label: 'LinkedIn', topic: '',
        q: ['linkedin', 'linkedin profile', 'is he on linkedin'],
        k: { linkedin: 4, social: 2, socials: 2 },
        a: '<p>Here\'s his <a href="https://www.linkedin.com/in/rohan-singh-688a7a1b8" target="_blank" rel="noopener">LinkedIn profile</a>.</p>',
        chips: ['github', 'contact']
      },
      {
        id: 'github', label: 'GitHub', topic: '',
        q: ['github', 'source code', 'show me his code', 'repositories'],
        k: { github: 4, 'source code': 3 },
        a: '<p>His code is on <a href="https://github.com/Rxrohans" target="_blank" rel="noopener">GitHub</a>, including <a href="https://github.com/Rxrohans/clinsafebench" target="_blank" rel="noopener">ClinSafeBench</a> and the device lifecycle platform. PayLens runs on <a href="https://huggingface.co/spaces/Rxrohans/PayLens-Dev" target="_blank" rel="noopener">Hugging Face</a>.</p>',
        chips: ['clinsafebench', 'linkedin']
      },
      {
        id: 'huggingface', label: 'Hugging Face', topic: '',
        q: ['hugging face', 'live demo', 'demo'],
        k: { huggingface: 4, demo: 3, spaces: 2 },
        a: '<p>The live demo of PayLens is on <a href="https://huggingface.co/spaces/Rxrohans/PayLens-Dev" target="_blank" rel="noopener">Hugging Face Spaces</a>. ClinSafeBench has its own <a href="https://rxrohans.github.io/clinsafebench/" target="_blank" rel="noopener">results page</a>.</p>',
        chips: ['paylens', 'clinsafebench']
      },
      {
        id: 'resume', label: 'Resume', topic: 'your resume',
        q: ['can i get his resume', 'download cv', 'resume', 'send me his cv'],
        k: { resume: 4, download: 2 },
        a: '<p>This site covers most of his resume: <a href="#experience">Experience</a>, <a href="#work">Work</a> and <a href="#about">Education and skills</a>. For a PDF copy, ask Rohan in a message and he\'ll send the version that fits your role.</p>',
        chips: ['contact', 'linkedin', 'experience']
      }
    ]
  };

  g.ROHAN_CHAT_KB = KB;
  if (typeof module !== 'undefined' && module.exports) module.exports = KB;
})(typeof window !== 'undefined' ? window : globalThis);
