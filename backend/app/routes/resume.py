"""Resume upload and analysis routes."""
import os
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from app.models import Resume, AnalysisResult
from app.services.ats_engine  import analyze_resume
from app.services.nlp_parser  import parse_resume, extract_text_from_file
from app.services.ai_enhancer import enhance_with_claude
from app.utils.helpers import validate_file

resume_bp = Blueprint("resume", __name__)


# ── Upload a file, extract & parse text ──────────────────────────
@resume_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload():
    user_id = int(get_jwt_identity())

    if "file" not in request.files:
        return jsonify({"error": "No file uploaded."}), 400

    f        = request.files["file"]
    filename = secure_filename(f.filename or "resume.txt")
    fbytes   = f.read()

    try:
        validate_file(filename, fbytes)
        raw_text = extract_text_from_file(fbytes, filename)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 400

    if len(raw_text.split()) < 30:
        return jsonify({
            "error": "Not enough text extracted. Try pasting the resume text directly."
        }), 400

    parsed = parse_resume(raw_text)
    ext    = os.path.splitext(filename)[1].lstrip(".").lower()

    resume = Resume(
        user_id    = user_id,
        raw_text   = raw_text[:60_000],
        file_name  = filename,
        file_type  = ext,
        word_count = len(raw_text.split()),
        parsed_data= parsed,
    )
    db.session.add(resume)
    db.session.commit()

    return jsonify({
        "resume_id":    resume.id,
        "file_name":    filename,
        "word_count":   resume.word_count,
        "parsed":       parsed,
        "text_preview": raw_text[:2000],
    }), 200


# ── Analyse (NLP engine + optional Claude) ───────────────────────
@resume_bp.route("/analyze", methods=["POST"])
@jwt_required()
def analyze():
    user_id = int(get_jwt_identity())

    # Accept both JSON and multipart/form-data
    if request.content_type and "multipart" in request.content_type:
        role        = (request.form.get("role") or "Full Stack Developer").strip()
        resume_text = request.form.get("resume_text", "")
        resume_id   = request.form.get("resume_id")

        if "file" in request.files:
            f = request.files["file"]
            fbytes = f.read()
            try:
                validate_file(f.filename, fbytes)
                resume_text = extract_text_from_file(fbytes, f.filename)
            except Exception as exc:
                return jsonify({"error": str(exc)}), 400
    else:
        d           = request.get_json(silent=True) or {}
        role        = (d.get("role") or "Full Stack Developer").strip()
        resume_text = d.get("resume_text", "")
        resume_id   = d.get("resume_id")

    # Fetch saved resume by ID if text not provided
    if resume_id and not resume_text:
        r = Resume.query.filter_by(id=resume_id, user_id=user_id).first()
        if not r:
            return jsonify({"error": "Resume not found."}), 404
        resume_text = r.raw_text

    if not resume_text or len(resume_text.strip()) < 50:
        return jsonify({"error": "Resume text is required (minimum 50 characters)."}), 400

    # ── Core NLP analysis (no API key needed) ─────────────────
    try:
        result = analyze_resume(resume_text, role)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        return jsonify({"error": "Analysis failed. Please try again."}), 500

    # ── Optional Claude AI enhancement ────────────────────────
    if request.args.get("use_ai", "false").lower() == "true":
        result = enhance_with_claude(resume_text, role, result)

    # ── Persist resume record if needed ───────────────────────
    if not resume_id:
        r = Resume(
            user_id    = user_id,
            raw_text   = resume_text[:60_000],
            file_name  = "pasted_text.txt",
            file_type  = "txt",
            word_count = len(resume_text.split()),
        )
        db.session.add(r)
        db.session.flush()
        resume_id = r.id

    # ── Persist analysis result ───────────────────────────────
    ar = AnalysisResult(
        user_id            = user_id,
        resume_id          = int(resume_id),
        target_role        = role,
        ats_score          = result["ats_score"],
        contact_score      = result["contact_score"],
        skills_score       = result["skills_score"],
        experience_score   = result["experience_score"],
        education_score    = result["education_score"],
        formatting_score   = result["formatting_score"],
        keyword_score      = result["keyword_score"],
        role_match         = result["role_match"],
        hiring_probability = result["hiring_probability"],
        matched_skills     = result["matched_skills"],
        missing_skills     = result["missing_skills"],
        suggestions        = result["suggestions"],
        strengths          = result["strengths"],
        weaknesses         = result["weaknesses"],
        career_tips        = result["career_tips"],
        summary            = result["summary"],
        meta_data          = {
            "name":  result.get("name"),
            "email": result.get("email"),
            **result.get("_meta", {}),
        },
    )
    db.session.add(ar)
    db.session.commit()

    return jsonify(ar.to_dict()), 200


# ── Fetch history ─────────────────────────────────────────────────
@resume_bp.route("/history", methods=["GET"])
@jwt_required()
def history():
    user_id = int(get_jwt_identity())
    page    = request.args.get("page", 1, type=int)
    per_pg  = min(request.args.get("per_page", 20, type=int), 50)

    paginated = (
        AnalysisResult.query
        .filter_by(user_id=user_id)
        .order_by(AnalysisResult.created_at.desc())
        .paginate(page=page, per_page=per_pg, error_out=False)
    )
    return jsonify({
        "results": [r.to_dict() for r in paginated.items],
        "total":   paginated.total,
        "page":    page,
        "pages":   paginated.pages,
    }), 200


# ── Single analysis ───────────────────────────────────────────────
@resume_bp.route("/<int:analysis_id>", methods=["GET"])
@jwt_required()
def get_analysis(analysis_id: int):
    user_id = int(get_jwt_identity())
    ar = AnalysisResult.query.filter_by(id=analysis_id, user_id=user_id).first()
    if not ar:
        return jsonify({"error": "Analysis not found."}), 404
    return jsonify(ar.to_dict()), 200


# ── Delete an analysis ────────────────────────────────────────────
@resume_bp.route("/<int:analysis_id>", methods=["DELETE"])
@jwt_required()
def delete_analysis(analysis_id: int):
    user_id = int(get_jwt_identity())
    ar = AnalysisResult.query.filter_by(id=analysis_id, user_id=user_id).first()
    if not ar:
        return jsonify({"error": "Analysis not found."}), 404
    db.session.delete(ar)
    db.session.commit()
    return jsonify({"message": "Deleted."}), 200
