"""
SmartResume AI — Resume Parser
Extracts structured data from raw text, PDF, and DOCX files.
"""
import re
import io
from typing import Any

# ════════════════════════════════════════════════════════════════
#  TEXT EXTRACTORS
# ════════════════════════════════════════════════════════════════

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract plain text from PDF bytes using PyMuPDF (fitz)."""
    try:
        import fitz  # PyMuPDF
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages = [page.get_text("text") for page in doc]
        doc.close()
        return "\n".join(pages).strip()
    except ImportError:
        raise RuntimeError("PyMuPDF not installed. Run: pip install PyMuPDF")
    except Exception as e:
        raise RuntimeError(f"PDF parsing failed: {e}")


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract plain text from DOCX bytes using python-docx."""
    try:
        from docx import Document
        doc = Document(io.BytesIO(file_bytes))
        paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
        # Also grab text from tables
        for table in doc.tables:
            for row in table.rows:
                for cell in row.cells:
                    if cell.text.strip():
                        paragraphs.append(cell.text.strip())
        return "\n".join(paragraphs).strip()
    except ImportError:
        raise RuntimeError("python-docx not installed. Run: pip install python-docx")
    except Exception as e:
        raise RuntimeError(f"DOCX parsing failed: {e}")


def extract_text_from_file(file_bytes: bytes, filename: str) -> str:
    """Auto-detect file type and extract text."""
    fname = filename.lower()
    if fname.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)
    elif fname.endswith(".docx"):
        return extract_text_from_docx(file_bytes)
    elif fname.endswith((".txt", ".md")):
        return file_bytes.decode("utf-8", errors="replace").strip()
    else:
        raise ValueError(f"Unsupported file type: {filename}. Supported: PDF, DOCX, TXT")


# ════════════════════════════════════════════════════════════════
#  FIELD EXTRACTORS
# ════════════════════════════════════════════════════════════════

def extract_name(text: str) -> str:
    """Heuristic: first non-empty line that looks like a name."""
    lines = [l.strip() for l in text.split("\n") if l.strip()]
    for line in lines[:4]:
        # 2-4 words, each starting with uppercase, no digits/special chars
        if re.match(r'^[A-Z][a-zA-Z\-\.\']+(?:\s+[A-Z][a-zA-Z\-\.\']+){1,3}$', line):
            if len(line) < 55 and not any(c.isdigit() for c in line):
                return line
    return "Not Found"


def extract_email(text: str) -> str:
    m = re.search(r'\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,7}\b', text)
    return m.group() if m else "Not Found"


def extract_phone(text: str) -> str:
    m = re.search(
        r'(?:\+?\d{1,3}[\s\-\.]?)?\(?\d{3,4}\)?[\s\-\.]?\d{3,4}[\s\-\.]?\d{3,4}', text
    )
    return re.sub(r'\s+', ' ', m.group().strip()) if m else "Not Found"


def extract_linkedin(text: str) -> str:
    m = re.search(r'(?:linkedin\.com/in/)([A-Za-z0-9\-]+)', text, re.IGNORECASE)
    return f"linkedin.com/in/{m.group(1)}" if m else "Not Found"


def extract_github(text: str) -> str:
    m = re.search(r'(?:github\.com/)([A-Za-z0-9\-]+)(?:/[A-Za-z0-9\-]*)?', text, re.IGNORECASE)
    return f"github.com/{m.group(1)}" if m else "Not Found"


def extract_skills(text: str) -> list[str]:
    """
    Extract skills from the dedicated skills section.
    Falls back to scanning the entire resume for known tech terms.
    """
    # Try to find skills section block
    skill_block_re = re.search(
        r'(?:technical\s*)?skills?(?:\s*&\s*[\w\s]+)?[:\-]?\s*\n([\s\S]{20,600}?)(?=\n[A-Z][A-Z\s]{3,}|\n\n[A-Z]|\Z)',
        text, re.IGNORECASE
    )
    raw = skill_block_re.group(1) if skill_block_re else text

    # Split on common delimiters
    candidates = re.split(r'[,|\•\–\-\n\t/]+', raw)
    skills = []
    seen: set[str] = set()
    for item in candidates:
        s = item.strip().strip('"\'*•→').strip()
        sl = s.lower()
        if 2 < len(s) < 45 and not s.isdigit() and sl not in seen:
            # Filter out obvious non-skills
            if not re.match(r'^(and|the|of|in|for|to|a|an|with|at|by|on|is|are|be|have|has)\b', sl):
                skills.append(s)
                seen.add(sl)

    return skills[:35]


def extract_education(text: str) -> list[dict]:
    """Extract education entries using regex patterns."""
    edu_start = None
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if re.search(r'\b(education|academic|qualifications?|degree)\b', line, re.IGNORECASE):
            edu_start = i; break
    if edu_start is None:
        return []

    block = '\n'.join(lines[edu_start: edu_start + 18])
    entries = []

    degree = re.search(
        r'\b(b\.?tech|m\.?tech|b\.?e\.?|m\.?e\.?|b\.?sc\.?|m\.?sc\.?|mba|phd|bca|mca|bachelor|master|doctorate)\b',
        block, re.IGNORECASE
    )
    university = re.search(
        r'(?:university|college|institute|iit|nit|bits)\s+(?:of\s+)?([A-Z][a-z\s]+)',
        block, re.IGNORECASE
    )
    year_range = re.search(r'\b(20\d{2})\s*(?:–|—|-|to)\s*(20\d{2}|present)\b', block, re.IGNORECASE)
    cgpa = re.search(r'\b(?:cgpa|gpa)\s*[:\-]?\s*([0-9]\.[0-9]+)\b', block, re.IGNORECASE)

    entry: dict[str, Any] = {}
    if degree:     entry["degree"]     = degree.group()
    if university: entry["university"] = university.group().strip()
    if year_range: entry["years"]      = f"{year_range.group(1)}–{year_range.group(2)}"
    if cgpa:       entry["cgpa"]       = cgpa.group(1)

    if entry:
        entries.append(entry)
    return entries


def extract_experience(text: str) -> list[dict]:
    """Extract work experience using job-title + company + date patterns."""
    exp_start = None
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if re.search(r'\b(experience|work\s*history|employment|career)\b', line, re.IGNORECASE):
            exp_start = i; break
    if exp_start is None:
        return []

    block = '\n'.join(lines[exp_start: exp_start + 50])
    entries = []

    pattern = re.compile(
        r'(?P<title>[A-Z][A-Za-z\s]+(?:Engineer|Developer|Analyst|Manager|Lead|Intern|Scientist|Designer|Architect))'
        r'\s*(?:@|at|,|\|)?\s*'
        r'(?P<company>[A-Z][A-Za-z\s&\.]{2,30}?)'
        r'\s*(?:\||\-|–)?\s*'
        r'(?P<start>(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{4})',
        re.IGNORECASE
    )
    for m in list(pattern.finditer(block))[:5]:
        entries.append({
            "title":   m.group("title").strip(),
            "company": m.group("company").strip().rstrip(",|"),
            "start":   m.group("start").strip(),
        })
    return entries


def extract_projects(text: str) -> list[dict]:
    """Extract project entries from resume."""
    proj_start = None
    lines = text.split('\n')
    for i, line in enumerate(lines):
        if re.search(r'\bprojects?\b', line, re.IGNORECASE):
            proj_start = i; break
    if proj_start is None:
        return []

    block = '\n'.join(lines[proj_start: proj_start + 40])
    projects = []

    # Pattern: project name on its own line, followed by tech/description
    proj_lines = [l.strip() for l in block.split('\n') if l.strip() and len(l.strip()) > 5]
    for i, line in enumerate(proj_lines[:10]):
        # Project name: short, title-case line without bullets
        if (re.match(r'^[A-Z][A-Za-z\s]+$', line) and
                5 < len(line) < 50 and
                not re.search(r'\b(project|portfolio)\b', line, re.IGNORECASE)):
            tech = ""
            if i + 1 < len(proj_lines):
                tech_match = re.search(r'\b(tech|stack|using|built with)[:\s]+(.+)', proj_lines[i+1], re.I)
                if tech_match:
                    tech = tech_match.group(2).strip()
            projects.append({"name": line, "tech": tech})
    return projects[:5]


def extract_certifications(text: str) -> list[str]:
    """Extract certification entries."""
    cert_kw = r'(certif\w+|certificate\w*|aws|google cloud|azure|coursera|udemy|edx|scrum|pmp|cisco|oracle)'
    lines = text.split('\n')
    certs = []
    for line in lines:
        if re.search(cert_kw, line, re.IGNORECASE) and len(line.strip()) > 8:
            clean = line.strip().lstrip('•-*→').strip()
            if clean and clean not in certs:
                certs.append(clean)
    return certs[:8]


# ════════════════════════════════════════════════════════════════
#  MAIN PARSE FUNCTION
# ════════════════════════════════════════════════════════════════

def parse_resume(text: str) -> dict:
    """Parse full resume text into structured components."""
    return {
        "name":            extract_name(text),
        "email":           extract_email(text),
        "phone":           extract_phone(text),
        "linkedin":        extract_linkedin(text),
        "github":          extract_github(text),
        "skills":          extract_skills(text),
        "education":       extract_education(text),
        "experience":      extract_experience(text),
        "projects":        extract_projects(text),
        "certifications":  extract_certifications(text),
        "word_count":      len(text.split()),
        "char_count":      len(text),
    }
