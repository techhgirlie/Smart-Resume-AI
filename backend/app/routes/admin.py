"""Admin dashboard routes — platform statistics and insights."""
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func
from app import db
from app.models import User, Resume, AnalysisResult

admin_bp = Blueprint("admin", __name__)


def _require_admin():
    """Return None if OK, else a (response, status) tuple."""
    uid  = int(get_jwt_identity())
    user = User.query.get(uid)
    if not user:
        return jsonify({"error": "User not found."}), 404
    # For the demo every authenticated user can see stats.
    # In production, check `user.is_admin` here.
    return None


@admin_bp.route("/stats", methods=["GET"])
@jwt_required()
def stats():
    err = _require_admin()
    if err:
        return err

    total_users    = User.query.count()
    total_resumes  = Resume.query.count()
    total_analyses = AnalysisResult.query.count()
    avg_ats = float(
        db.session.query(func.avg(AnalysisResult.ats_score)).scalar() or 0
    )

    # Top roles
    top_roles = (
        db.session.query(
            AnalysisResult.target_role,
            func.count(AnalysisResult.id).label("cnt"),
        )
        .group_by(AnalysisResult.target_role)
        .order_by(func.count(AnalysisResult.id).desc())
        .limit(8).all()
    )

    # Score distribution
    score_dist = {
        "excellent_80_100": AnalysisResult.query.filter(AnalysisResult.ats_score >= 80).count(),
        "good_60_79":       AnalysisResult.query.filter(AnalysisResult.ats_score.between(60, 79)).count(),
        "fair_40_59":       AnalysisResult.query.filter(AnalysisResult.ats_score.between(40, 59)).count(),
        "poor_below_40":    AnalysisResult.query.filter(AnalysisResult.ats_score  < 40).count(),
    }

    # Recent activity (last 10)
    recent = (
        AnalysisResult.query
        .order_by(AnalysisResult.created_at.desc())
        .limit(10).all()
    )

    # Average scores per category
    avg_cats = db.session.query(
        func.avg(AnalysisResult.skills_score).label("skills"),
        func.avg(AnalysisResult.experience_score).label("experience"),
        func.avg(AnalysisResult.education_score).label("education"),
        func.avg(AnalysisResult.formatting_score).label("formatting"),
        func.avg(AnalysisResult.keyword_score).label("keywords"),
    ).first()

    return jsonify({
        "overview": {
            "total_users":     total_users,
            "total_resumes":   total_resumes,
            "total_analyses":  total_analyses,
            "avg_ats_score":   round(avg_ats, 1),
        },
        "top_roles": [
            {"role": r, "count": c} for r, c in top_roles
        ],
        "score_distribution": score_dist,
        "avg_category_scores": {
            "skills":      round(float(avg_cats.skills     or 0), 1),
            "experience":  round(float(avg_cats.experience or 0), 1),
            "education":   round(float(avg_cats.education  or 0), 1),
            "formatting":  round(float(avg_cats.formatting or 0), 1),
            "keywords":    round(float(avg_cats.keywords   or 0), 1),
        },
        "recent_analyses": [
            {
                "id":    a.id,
                "role":  a.target_role,
                "score": a.ats_score,
                "date":  a.created_at.strftime("%d %b %Y"),
            }
            for a in recent
        ],
    }), 200


@admin_bp.route("/users", methods=["GET"])
@jwt_required()
def list_users():
    err = _require_admin()
    if err:
        return err

    page   = request.args.get("page", 1, type=int)
    per_pg = min(request.args.get("per_page", 20, type=int), 100)

    paginated = User.query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_pg, error_out=False
    )
    return jsonify({
        "users": [
            {
                **u.to_dict(),
                "resume_count":   Resume.query.filter_by(user_id=u.id).count(),
                "analysis_count": AnalysisResult.query.filter_by(user_id=u.id).count(),
            }
            for u in paginated.items
        ],
        "total": paginated.total,
        "pages": paginated.pages,
        "page":  page,
    }), 200
