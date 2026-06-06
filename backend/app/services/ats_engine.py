"""
SmartResume AI — Production ATS Scoring Engine
Real rule-based NLP: regex + keyword analysis + scoring algorithms.
No external API required for core analysis.
"""
import re
from typing import Any

# ════════════════════════════════════════════════════════════════
#  ROLE KEYWORD DATABASE  (8 roles, exhaustive)
# ════════════════════════════════════════════════════════════════
ROLE_DB: dict[str, dict[str, list[str]]] = {
    "Full Stack Developer": {
        "core":      ["react","node.js","javascript","typescript","html","css","rest api","git","sql","database","express","api"],
        "preferred": ["docker","aws","redis","graphql","nextjs","mongodb","postgresql","webpack","jest","nginx","tailwind","vue","ci/cd"],
        "tools":     ["git","github","postman","jira","vscode","figma","jenkins"],
        "concepts":  ["agile","scrum","microservices","system design","mvc","oop","restful","oauth","jwt","caching"],
    },
    "Frontend Developer": {
        "core":      ["react","javascript","html","css","typescript","responsive design","git","rest api","dom"],
        "preferred": ["vue.js","angular","nextjs","tailwind","webpack","jest","react native","accessibility","figma","redux","sass","vite","storybook"],
        "tools":     ["vscode","chrome devtools","github","figma","npm","yarn"],
        "concepts":  ["performance optimization","cross-browser","mobile-first","web accessibility","wcag","seo","pwa","lazy loading"],
    },
    "Backend Developer": {
        "core":      ["python","java","node.js","rest api","sql","database","git","authentication","server","http"],
        "preferred": ["docker","microservices","redis","kafka","mongodb","postgresql","spring boot","django","fastapi","flask","grpc","graphql"],
        "tools":     ["postman","github","jenkins","docker","linux"],
        "concepts":  ["system design","scalability","caching","security","api design","database indexing","message queues","orm"],
    },
    "Data Analyst": {
        "core":      ["python","sql","excel","data visualization","statistics","pandas","numpy","data analysis","reporting"],
        "preferred": ["tableau","power bi","matplotlib","seaborn","machine learning","r","spark","hadoop","looker","google analytics","jupyter"],
        "tools":     ["jupyter notebook","excel","tableau","sql server","powerbi","google sheets"],
        "concepts":  ["data cleaning","etl","kpi","forecasting","a/b testing","cohort analysis","regression","statistical analysis"],
    },
    "AI/ML Engineer": {
        "core":      ["python","machine learning","deep learning","tensorflow","pytorch","scikit-learn","numpy","pandas","neural network"],
        "preferred": ["nlp","computer vision","transformers","hugging face","mlops","docker","kubernetes","aws sagemaker","wandb","mlflow","langchain","llm"],
        "tools":     ["jupyter","wandb","mlflow","git","docker","colab"],
        "concepts":  ["model deployment","feature engineering","data preprocessing","hyperparameter tuning","cross-validation","fine-tuning","rag"],
    },
    "Cloud Engineer": {
        "core":      ["aws","azure","gcp","terraform","kubernetes","docker","linux","networking","cloud","infrastructure"],
        "preferred": ["ansible","jenkins","cloudformation","serverless","vpc","iam","s3","ec2","rds","lambda","eks","ecs","helm"],
        "tools":     ["terraform","ansible","grafana","prometheus","datadog"],
        "concepts":  ["infrastructure as code","devops","monitoring","security","high availability","disaster recovery","cost optimization"],
    },
    "DevOps Engineer": {
        "core":      ["docker","kubernetes","ci/cd","linux","bash","git","monitoring","aws","automation","pipeline"],
        "preferred": ["jenkins","github actions","terraform","ansible","prometheus","grafana","nginx","helm","argocd","elk stack","datadog"],
        "tools":     ["jira","confluence","datadog","pagerduty","slack"],
        "concepts":  ["site reliability","incident management","observability","gitops","security","sre","devsecops","runbooks"],
    },
    "Web Developer": {
        "core":      ["html","css","javascript","responsive design","git","website","browser","dom"],
        "preferred": ["react","php","wordpress","mysql","bootstrap","jquery","seo","figma","cms","laravel","shopify"],
        "tools":     ["vscode","github","google search console","chrome devtools"],
        "concepts":  ["performance","cross-browser compatibility","accessibility","seo optimization","web standards","mobile-first"],
    },
}

# ── Language assets ──────────────────────────────────────────────
STRONG_VERBS = {
    "architected","automated","accelerated","achieved","boosted","built",
    "created","decreased","delivered","deployed","designed","developed",
    "drove","engineered","established","executed","expanded","generated",
    "implemented","improved","increased","innovated","integrated","launched",
    "led","managed","mentored","migrated","modernized","optimized","oversaw",
    "pioneered","produced","reduced","refactored","resolved","scaled","shipped",
    "streamlined","transformed","upgraded","spearheaded","coordinated","collaborated",
}

WEAK_VERBS = {
    "helped","assisted","worked","involved","participated","contributed to",
    "did","was responsible","used","supported","tried","handled","dealt with",
    "took care of","exposed to","familiar with",
}

FILLER_PHRASES = [
    "various","multiple","several","different","numerous",
    "responsibilities include","duties included","worked on","exposed to",
    "responsible for","and so on","etc.",
]

METRIC_PATTERNS = [
    r'\d+\s*%',
    r'\$\s*\d[\d,]*(?:\.\d+)?[KMBkmb]?',
    r'\d+[KMBkmb]\+?\s',
    r'\d+\s*x\b',
    r'\d+\+?\s*(users?|customers?|clients?|students?|people|engineers?)',
    r'\d+\+?\s*(requests?|transactions?|records?)',
    r'\b(increased?|decreased?|improved?|reduced?|grew?|saved?|generated?|boosted?)\w*\s+(?:by\s+)?\d',
    r'\d+\s*(?:ms|milliseconds?|seconds?)',
    r'(?:top\s*)?\d+\s*(?:out of|\/)\s*\d+',
    r'#\s*\d+\s*(?:out of|\/)',
]

SECTION_PATTERNS = {
    "experience":     r'\b(experience|work\s*history|employment|professional\s*background|work\s*experience)\b',
    "education":      r'\b(education|academic|qualification|degree|university|college|school)\b',
    "skills":         r'\b(skills|technical\s*skills|technologies|tech\s*stack|competencies|expertise|proficiencies)\b',
    "projects":       r'\b(projects?|portfolio|personal\s*projects?|open\s*source)\b',
    "certifications": r'\b(certifications?|certificates?|credentials?|courses?|training)\b',
    "summary":        r'\b(summary|objective|profile|about\s*me|overview|professional\s*summary)\b',
    "achievements":   r'\b(achievements?|accomplishments?|awards?|honors?)\b',
    "internships":    r'\b(internship|intern|trainee)\b',
}

# ════════════════════════════════════════════════════════════════
#  SCORING FUNCTIONS
# ════════════════════════════════════════════════════════════════

def detect_sections(text: str) -> dict[str, bool]:
    t = text.lower()
    return {s: bool(re.search(p, t, re.IGNORECASE)) for s, p in SECTION_PATTERNS.items()}


def score_contact_info(text: str) -> tuple[int, dict]:
    info: dict[str, Any] = {}
    score = 0

    em = re.search(r'\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b', text)
    if em:
        info["email"] = em.group(); score += 25

    ph = re.search(r'(\+?\d{1,3}[\s\-.]?)?\(?\d{3}\)?[\s\-.]?\d{3}[\s\-.]?\d{4}', text)
    if ph:
        info["phone"] = ph.group().strip(); score += 20

    if re.search(r'linkedin\.com/in/[\w\-]+', text, re.IGNORECASE):
        info["linkedin"] = True; score += 20

    if re.search(r'github\.com/[\w\-]+', text, re.IGNORECASE):
        info["github"] = True; score += 15

    if re.search(r'https?://[\w\-\.]+\.(com|io|dev|me|app|tech)', text, re.IGNORECASE):
        info["portfolio"] = True; score += 10

    lines = [l.strip() for l in text.split('\n') if l.strip()]
    if lines and re.match(r'^[A-Z][a-z\-\']+(?:\s+[A-Z][a-z\-\']+){1,3}$', lines[0]) and len(lines[0]) < 50:
        info["name"] = lines[0]; score += 10

    return min(score, 100), info


def score_skills(text: str, role: str) -> tuple[int, list[str], list[str]]:
    rd = ROLE_DB.get(role, ROLE_DB["Full Stack Developer"])
    tl = text.lower()
    core, pref, conc = rd["core"], rd.get("preferred",[]), rd.get("concepts",[])

    def match_list(lst: list[str]) -> list[str]:
        return [s for s in lst if re.search(r'\b' + re.escape(s.lower()) + r'\b', tl)]

    mc, mp, mn = match_list(core), match_list(pref), match_list(conc)
    cp = len(mc) / len(core) if core else 0
    pp = len(mp) / len(pref) if pref else 0
    np_ = len(mn) / len(conc) if conc else 0
    score = int(cp * 60 + pp * 25 + np_ * 15)

    matched_all = mc + mp + mn
    seen: set[str] = set(s.lower() for s in matched_all)
    missing = [s for s in (core + pref) if s.lower() not in seen][:8]
    return min(score, 100), matched_all, missing


def score_experience(text: str) -> tuple[int, dict]:
    details: dict[str, Any] = {"years": 0, "jobs": 0, "has_internship": False}
    score = 45

    date_ranges = re.findall(
        r'((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|january|february|march|april|june|'
        r'july|august|september|october|november|december)[\s,]+\d{4}|\d{4})\s*(?:–|—|-|to)\s*'
        r'((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[\s,]+\d{4}|\d{4}|present|current|now)',
        text, re.IGNORECASE
    )
    details["jobs"] = min(len(date_ranges), 5)

    years = 0
    for s, e in date_ranges:
        sy = re.search(r'\d{4}', s)
        ey = re.search(r'\d{4}', e) if e.lower() not in ('present','current','now') else None
        if sy:
            years += max(0, int(ey.group() if ey else 2025) - int(sy.group()))
    details["years"] = min(years, 20)

    if re.search(r'\b(intern|internship|trainee)\b', text, re.IGNORECASE):
        details["has_internship"] = True; score += 10

    score += min(details["jobs"] * 8, 24)
    score += min(details["years"] * 4, 16)
    return min(score, 100), details


def score_education(text: str) -> tuple[int, dict]:
    details: dict[str, Any] = {}
    score = 0
    tl = text.lower()

    degree_pats = [
        r'\b(b\.?tech|bachelor\s+of\s+technology)\b',
        r'\b(m\.?tech|master\s+of\s+technology)\b',
        r'\b(b\.?[es]\.?|bachelor\s+of\s+(?:engineering|science))\b',
        r'\b(m\.?s\.?c?\.?|master\s+of\s+science)\b',
        r'\b(mba|master\s+of\s+business)\b',
        r'\b(phd|doctorate)\b',
        r'\b(bca|mca)\b',
    ]
    for dp in degree_pats:
        m = re.search(dp, tl)
        if m: details["degree"] = m.group(); score += 35; break

    cgpa = re.search(r'\b(?:cgpa|gpa)\s*[:\-]?\s*([0-9]\.[0-9]+)\b', tl)
    if cgpa:
        gpa = float(cgpa.group(1))
        details["cgpa"] = gpa
        score += 20 if gpa >= 8.5 else 14 if gpa >= 7.5 else 7

    cs_fields = ['computer science','software engineering','information technology',
                 'data science','artificial intelligence','computer engineering']
    if any(f in tl for f in cs_fields):
        details["cs_field"] = True; score += 20

    if re.search(r'\b(iit|nit|bits|iisc)\b', tl):
        score += 15

    year = re.search(r'\b(20[1-3]\d)\b', text)
    if year: details["grad_year"] = year.group(); score += 10

    return min(score, 100), details


def score_projects(text: str) -> tuple[int, dict]:
    details: dict[str, Any] = {"count": 0, "has_github": False, "has_demo": False}
    score = 0
    tl = text.lower()

    indicators = [
        r'(?:built|developed|created|designed|implemented)\s+(?:a|an|the)?\s*\w+\s+(?:using|with|in)',
        r'github\.com/[\w\-]+/[\w\-]+',
        r'(?:live|demo|deployed|hosted)\s*(?:url|link|site|version|at)?',
        r'tech(?:nologies|nology|\s*stack)?\s*(?:used|:)',
    ]
    cnt = sum(len(re.findall(p, tl, re.IGNORECASE)) for p in indicators)
    details["count"] = min(cnt, 6)

    if re.search(r'github\.com/[\w\-]+/[\w\-]+', text, re.IGNORECASE):
        details["has_github"] = True; score += 20
    if re.search(r'(?:live|demo|deployed)\s*(?:url|link|site)?', tl):
        details["has_demo"] = True; score += 10

    score += min(details["count"] * 12, 45)
    tech_hits = len(re.findall(
        r'\b(react|node|python|flask|django|aws|docker|mongodb|postgresql|redis|express|fastapi)\b', tl
    ))
    score += min(tech_hits * 3, 25)
    return min(score, 100), details


def score_action_verbs(text: str) -> tuple[int, list[str], list[str]]:
    words = set(re.findall(r'\b[a-z]+\b', text.lower()))
    strong = sorted(STRONG_VERBS & words)
    weak   = sorted(WEAK_VERBS   & words)
    filler = [f for f in FILLER_PHRASES if f in text.lower()]
    score  = min(len(strong) * 10, 70) - len(weak) * 8 - len(filler) * 4
    return max(20, min(score, 100)), strong, weak


def score_achievements(text: str) -> tuple[int, list[str]]:
    found = []
    for p in METRIC_PATTERNS:
        found.extend(re.findall(p, text, re.IGNORECASE))
    found = list(set(str(f) for f in found if f))
    return min(len(found) * 18, 100), found


def score_formatting(text: str) -> tuple[int, dict]:
    details: dict[str, Any] = {}
    wc = len(text.split())
    details["word_count"] = wc
    score = 0
    score += 40 if 380 <= wc <= 820 else 22 if 200 <= wc <= 1000 else 8

    secs = detect_sections(text)
    score += sum(secs.get(s, False) for s in ["experience","education","skills"]) * 16
    score += sum(secs.get(s, False) for s in ["projects","certifications","summary"]) * 4
    details["sections"] = {k: v for k, v in secs.items() if v}
    return min(score, 100), details


def score_keywords(text: str, role: str) -> tuple[int, dict]:
    rd  = ROLE_DB.get(role, ROLE_DB["Full Stack Developer"])
    all_kw = rd["core"] + rd.get("preferred",[]) + rd.get("concepts",[])
    tl  = text.lower()
    hits = [kw for kw in all_kw if re.search(r'\b' + re.escape(kw.lower()) + r'\b', tl)]
    density = len(hits) / len(all_kw) if all_kw else 0
    score = (90 if density >= 0.35 else 75 if density >= 0.25 else
             60 if density >= 0.15 else 40 if density >= 0.08 else 20)
    return score, {"density": round(density * 100, 1), "hits": len(hits)}


# ════════════════════════════════════════════════════════════════
#  SUGGESTION ENGINE
# ════════════════════════════════════════════════════════════════

def _sug(cat: str, sev: str, msg: str) -> dict:
    return {"category": cat, "severity": sev, "message": msg}


def generate_suggestions(
    text: str, role: str, scores: dict,
    matched: list, missing: list, strong_verbs: list, weak_verbs: list,
    achievements: list, sections: dict, fmt_details: dict,
) -> list[dict]:
    s, sug = scores, []

    # Contact
    if s["contact"] < 70:
        if not re.search(r'github\.com', text, re.I):
            sug.append(_sug("Contact Info","high",
                "Add a GitHub profile link — recruiters actively verify technical skills through GitHub."))
        if not re.search(r'linkedin\.com', text, re.I):
            sug.append(_sug("Contact Info","medium",
                "Include your LinkedIn profile URL for professional visibility."))

    # Skills
    if missing:
        top3 = ", ".join(missing[:3])
        sug.append(_sug("Technical Skills","high",
            f"Critical skills missing for {role}: {top3}. Add these to your skills section or demonstrate them in projects."))
    if s["skills"] < 45:
        sug.append(_sug("Technical Skills","high",
            "Skills section needs major expansion. List ALL technologies used — frameworks, databases, cloud tools, CI/CD pipelines."))

    # Achievements
    if not achievements:
        sug.append(_sug("Achievements","high",
            "No measurable achievements found. Add specific metrics: 'Improved API latency by 40%', 'Built system for 10K+ users', 'Reduced CI build time by 60%'."))
    elif len(achievements) < 3:
        sug.append(_sug("Achievements","medium",
            f"Only {len(achievements)} metric(s) detected. Every bullet point in experience should quantify impact with numbers, percentages, or scale."))

    # Verbs
    if weak_verbs:
        wv = ", ".join(f'"{v}"' for v in weak_verbs[:3])
        sug.append(_sug("Language","medium",
            f"Weak verbs detected: {wv}. Replace with power verbs: built, engineered, optimized, deployed, architected, scaled."))
    if len(strong_verbs) < 5:
        sug.append(_sug("Language","medium",
            "Use strong action verbs to begin each bullet point. Recruiters spend 7 seconds on first scan — verbs carry the most weight."))

    # Projects
    if not sections.get("projects"):
        sug.append(_sug("Projects","high",
            "No Projects section found. Add 2-3 technical projects with tech stack, your role, and measurable outcomes (GitHub link + live demo preferred)."))

    # Certifications
    if not sections.get("certifications"):
        sug.append(_sug("Certifications","low",
            f"Consider earning a certification relevant to {role} (AWS, GCP, Meta, Coursera) to differentiate yourself from other candidates."))

    # Summary
    if not sections.get("summary"):
        sug.append(_sug("Structure","low",
            "Add a 2-3 line Professional Summary at the top: your title, years of experience, specialization, and standout achievement."))

    # Word count
    wc = fmt_details.get("word_count", 0)
    if wc < 300:
        sug.append(_sug("Content Depth","high",
            f"Resume is too sparse ({wc} words). Expand bullet points: explain WHAT you did, HOW you did it, and the measurable RESULT."))
    elif wc > 1000:
        sug.append(_sug("Formatting","medium",
            f"Resume may be too long ({wc} words). For 0-5 years experience, target 1 page (450-700 words). Remove old/irrelevant content."))

    # Role-specific
    if role in ("AI/ML Engineer", "Data Analyst") and not re.search(r'\b(kaggle|hugging face|colab|research|publication)\b', text, re.I):
        sug.append(_sug("Portfolio","medium",
            "For AI/ML roles, include a Kaggle profile link, Colab notebooks, or research papers to demonstrate practical expertise."))

    if role in ("Cloud Engineer", "DevOps Engineer") and s.get("skills", 0) < 60:
        sug.append(_sug("Certifications","high",
            "Cloud/DevOps roles highly value certifications. Earn at least one: AWS Solutions Architect, CKA, or GCP Professional Cloud Architect."))

    return sug[:10]


# ════════════════════════════════════════════════════════════════
#  STRENGTHS, WEAKNESSES, CAREER TIPS
# ════════════════════════════════════════════════════════════════

def generate_strengths_weaknesses(
    scores: dict, role: str, matched: list,
    achievements: list, strong_verbs: list, sections: dict,
) -> tuple[list[str], list[str]]:
    st, wk = [], []

    if scores.get("contact",0) >= 80:   st.append("Complete contact profile with GitHub and LinkedIn links")
    if scores.get("skills",0) >= 70:    st.append(f"Strong technical skills alignment with {role} requirements")
    if len(matched) >= 8:               st.append(f"High keyword density — {len(matched)} relevant skills detected")
    if len(achievements) >= 3:          st.append(f"Quantified achievements with {len(achievements)} measurable metrics")
    if len(strong_verbs) >= 8:          st.append("Professional language with impactful action verbs throughout")
    if sections.get("projects"):        st.append("Technical projects section demonstrates hands-on experience")
    if sections.get("certifications"):  st.append("Certifications add credibility and role alignment signal")
    if scores.get("education",0) >= 75: st.append("Strong academic background in a relevant technical field")
    if scores.get("formatting",0) >= 75:st.append("Well-structured resume with all key sections present")

    if scores.get("contact",0) < 60:   wk.append("Incomplete contact — missing GitHub or LinkedIn profile")
    if scores.get("skills",0) < 50:    wk.append(f"Insufficient technical skills coverage for {role}")
    if not achievements:               wk.append("No measurable achievements — impact is entirely unquantified")
    if len(strong_verbs) < 4:          wk.append("Passive language dominates — insufficient use of action verbs")
    if not sections.get("projects"):   wk.append("Missing Projects section — critical for technical credibility")
    if not sections.get("summary"):    wk.append("No professional summary — value proposition is unclear")
    if scores.get("formatting",0) < 50:wk.append("Resume structure needs improvement — missing key sections")
    if scores.get("keywords",0) < 40:  wk.append("Low keyword density — may not pass automated ATS filters")

    return st[:5], wk[:4]


CAREER_TIPS: dict[str, list[str]] = {
    "Full Stack Developer": [
        "Deploy a full-stack SaaS project on Vercel + Railway/Render with custom domain to demonstrate end-to-end ownership.",
        "Earn AWS Cloud Practitioner certification — it validates cloud awareness that 90% of full-stack roles now require.",
        "Contribute to an active open-source repo (React ecosystem, NestJS, etc.) and mention merged PRs on your resume.",
    ],
    "Frontend Developer": [
        "Build a portfolio site scoring 95+ on Lighthouse performance to prove you practice what you preach.",
        "Add Framer Motion or React Spring animations to a project — visual polish strongly differentiates frontend candidates.",
        "Earn Meta Front-End Developer or Google UX Design certificate on Coursera to validate your skills officially.",
    ],
    "Backend Developer": [
        "Design a system with at least two services communicating via message queue (RabbitMQ/Kafka) and document the architecture.",
        "Write a detailed API documentation using Swagger/OpenAPI for your best project and link it in your resume.",
        "Practice 2-3 system design problems weekly (LLD + HLD) — almost every backend interview includes a design round.",
    ],
    "Data Analyst": [
        "Create 2-3 end-to-end Kaggle notebooks solving real business problems and link your profile in your resume.",
        "Build a live Tableau/Power BI dashboard with real data and host it publicly — visual dashboards land callbacks.",
        "Earn the Google Data Analytics Professional Certificate — it's widely recognized and validates core competencies.",
    ],
    "AI/ML Engineer": [
        "Deploy an ML model as a REST API using FastAPI + Docker and host on Hugging Face Spaces for a live demo link.",
        "Publish a write-up on a Kaggle competition or ML experiment on Medium/Towards Data Science to build authority.",
        "Contribute to an open-source LLM or MLOps tool — recruiters actively check GitHub stars and contributions.",
    ],
    "Cloud Engineer": [
        "Earn AWS Solutions Architect Associate or GCP Professional Cloud Architect — these are near-mandatory for cloud roles.",
        "Build and document a complete 3-tier infrastructure using Terraform with dev/staging/prod environments on GitHub.",
        "Create architecture diagrams for your projects using draw.io and include them in your GitHub README.",
    ],
    "DevOps Engineer": [
        "Set up a complete GitOps pipeline (GitHub Actions → ArgoCD → K8s) for a personal project and share the repo.",
        "Earn CKA (Certified Kubernetes Administrator) — it's the gold standard for DevOps/SRE roles.",
        "Add an Observability stack (Prometheus + Grafana + Loki) to a side project to demonstrate SRE thinking.",
    ],
    "Web Developer": [
        "Build a portfolio with sub-2-second load time and document the optimizations — show recruiters you care about performance.",
        "Earn a Shopify Partner or WordPress Developer certification to validate CMS expertise for agency roles.",
        "Launch an actual small website for a local business or non-profit — real deployments beat tutorials every time.",
    ],
}


# ════════════════════════════════════════════════════════════════
#  MAIN ANALYSIS FUNCTION
# ════════════════════════════════════════════════════════════════

def analyze_resume(text: str, role: str = "Full Stack Developer") -> dict:
    """
    Complete ATS analysis using rule-based NLP — no external API required.
    Returns a structured dict fully compatible with the frontend.
    """
    text = text.strip()
    if len(text) < 50:
        raise ValueError("Resume text too short. Please provide complete resume content.")

    # ── Run all scorers ──────────────────────────────────────────
    contact_score,  c_info   = score_contact_info(text)
    skills_score,   matched, missing = score_skills(text, role)
    exp_score,      exp_det  = score_experience(text)
    edu_score,      edu_det  = score_education(text)
    proj_score,     proj_det = score_projects(text)
    fmt_score,      fmt_det  = score_formatting(text)
    kw_score,       kw_det   = score_keywords(text, role)
    verb_score, strong_v, weak_v = score_action_verbs(text)
    ach_score,      achs     = score_achievements(text)
    sections = detect_sections(text)

    # ── Weighted ATS score ───────────────────────────────────────
    ats = int(
        contact_score * 0.10 + skills_score * 0.25 + exp_score * 0.20 +
        edu_score     * 0.15 + proj_score   * 0.10 + fmt_score * 0.10 +
        kw_score      * 0.10
    )
    role_match = int(skills_score * 0.6 + kw_score * 0.4)
    hiring_prob = min(int(ats * 0.4 + role_match * 0.3 + ach_score * 0.2 + verb_score * 0.1), 95)

    scores_map = dict(
        contact=contact_score, skills=skills_score,
        experience=exp_score, education=edu_score,
        formatting=fmt_score, keywords=kw_score,
    )

    suggestions = generate_suggestions(
        text, role, scores_map, matched, missing,
        strong_v, weak_v, achs, sections,
        {"word_count": fmt_det.get("word_count", 0)},
    )
    strengths, weaknesses = generate_strengths_weaknesses(
        scores_map, role, matched, achs, strong_v, sections
    )
    career_tips = CAREER_TIPS.get(role, CAREER_TIPS["Full Stack Developer"])

    level = ("Excellent" if ats >= 80 else "Good" if ats >= 65 else
             "Average"   if ats >= 50 else "Needs Work")
    summary = (
        f"Your resume scores {ats}/100 for the {role} role ({level}). "
        f"{len(matched)} relevant skills detected with {len(achs)} measurable achievement(s). "
    ) + (f"Key gaps: {', '.join(missing[:3])}. " if missing else "") + (
        f"Replace passive verbs ({', '.join(weak_v[:2])}) with stronger action verbs." if weak_v else ""
    )

    return {
        "ats_score":           ats,
        "contact_score":       contact_score,
        "skills_score":        skills_score,
        "experience_score":    exp_score,
        "education_score":     edu_score,
        "formatting_score":    fmt_score,
        "keyword_score":       kw_score,
        "summary":             summary.strip(),
        "matched_skills":      matched,
        "missing_skills":      missing,
        "suggestions":         suggestions,
        "strengths":           strengths,
        "weaknesses":          weaknesses,
        "hiring_probability":  hiring_prob,
        "role_match":          role_match,
        "name":                c_info.get("name", "Not Found"),
        "email":               c_info.get("email", "Not Found"),
        "career_tips":         career_tips,
        "_meta": {
            "action_score":     verb_score,
            "achievement_score":ach_score,
            "strong_verbs":     strong_v[:10],
            "weak_verbs":       weak_v,
            "sections_found":   [k for k, v in sections.items() if v],
            "word_count":       fmt_det.get("word_count", 0),
            "experience_years": exp_det.get("years", 0),
            "keyword_density":  kw_det.get("density", 0),
            "has_github":       c_info.get("github", False),
            "has_linkedin":     c_info.get("linkedin", False),
        },
    }
