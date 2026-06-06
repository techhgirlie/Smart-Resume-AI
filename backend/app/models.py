"""
SmartResume AI — SQLAlchemy Database Models
"""
from datetime import datetime
from app import db


class User(db.Model):
    __tablename__ = "users"

    id         = db.Column(db.Integer,     primary_key=True)
    name       = db.Column(db.String(120), nullable=False)
    email      = db.Column(db.String(180), unique=True, nullable=False, index=True)
    password   = db.Column(db.String(256), nullable=False)
    is_admin   = db.Column(db.Boolean,     default=False)
    created_at = db.Column(db.DateTime,    default=datetime.utcnow)

    resumes  = db.relationship("Resume",         backref="user", lazy=True, cascade="all,delete-orphan")
    analyses = db.relationship("AnalysisResult", backref="user", lazy=True, cascade="all,delete-orphan")

    def to_dict(self) -> dict:
        return {
            "id":       self.id,
            "name":     self.name,
            "email":    self.email,
            "is_admin": self.is_admin,
            "joined":   self.created_at.strftime("%b %Y"),
            "initials": "".join(w[0].upper() for w in self.name.split()[:2]),
        }


class Resume(db.Model):
    __tablename__ = "resumes"

    id          = db.Column(db.Integer,     primary_key=True)
    user_id     = db.Column(db.Integer,     db.ForeignKey("users.id"), nullable=False, index=True)
    raw_text    = db.Column(db.Text,        nullable=False)
    file_name   = db.Column(db.String(255))
    file_type   = db.Column(db.String(10))
    word_count  = db.Column(db.Integer,     default=0)
    parsed_data = db.Column(db.JSON)          # name, email, phone, skills, education …
    uploaded_at = db.Column(db.DateTime,    default=datetime.utcnow)

    analyses = db.relationship("AnalysisResult", backref="resume", lazy=True, cascade="all,delete-orphan")


class AnalysisResult(db.Model):
    __tablename__ = "analysis_results"

    id                 = db.Column(db.Integer, primary_key=True)
    user_id            = db.Column(db.Integer, db.ForeignKey("users.id"),   nullable=False, index=True)
    resume_id          = db.Column(db.Integer, db.ForeignKey("resumes.id"), nullable=False)
    target_role        = db.Column(db.String(100))

    # Category scores (0-100)
    ats_score          = db.Column(db.Integer)
    contact_score      = db.Column(db.Integer)
    skills_score       = db.Column(db.Integer)
    experience_score   = db.Column(db.Integer)
    education_score    = db.Column(db.Integer)
    formatting_score   = db.Column(db.Integer)
    keyword_score      = db.Column(db.Integer)

    # Composite scores
    role_match         = db.Column(db.Integer)
    hiring_probability = db.Column(db.Integer)

    # JSON payloads
    matched_skills     = db.Column(db.JSON)
    missing_skills     = db.Column(db.JSON)
    suggestions        = db.Column(db.JSON)
    strengths          = db.Column(db.JSON)
    weaknesses         = db.Column(db.JSON)
    career_tips        = db.Column(db.JSON)
    meta_data          = db.Column(db.JSON)   # name, email, strong_verbs, word_count …

    summary            = db.Column(db.Text)
    created_at         = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self) -> dict:
        return {
            "id":                  self.id,
            "target_role":         self.target_role,
            "ats_score":           self.ats_score,
            "contact_score":       self.contact_score,
            "skills_score":        self.skills_score,
            "experience_score":    self.experience_score,
            "education_score":     self.education_score,
            "formatting_score":    self.formatting_score,
            "keyword_score":       self.keyword_score,
            "role_match":          self.role_match,
            "hiring_probability":  self.hiring_probability,
            "matched_skills":      self.matched_skills  or [],
            "missing_skills":      self.missing_skills  or [],
            "suggestions":         self.suggestions     or [],
            "strengths":           self.strengths       or [],
            "weaknesses":          self.weaknesses      or [],
            "career_tips":         self.career_tips     or [],
            "summary":             self.summary,
            "name":               (self.meta_data or {}).get("name",  ""),
            "email":              (self.meta_data or {}).get("email", ""),
            "role":                self.target_role,
            "date":                self.created_at.strftime("%d %b %Y"),
        }


class TokenBlocklist(db.Model):
    """Stores revoked JWT JTIs for secure logout."""
    __tablename__ = "token_blocklist"

    id         = db.Column(db.Integer,    primary_key=True)
    jti        = db.Column(db.String(36), nullable=False, unique=True, index=True)
    created_at = db.Column(db.DateTime,   default=datetime.utcnow)
