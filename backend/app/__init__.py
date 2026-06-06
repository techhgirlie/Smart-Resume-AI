"""
SmartResume AI — Flask Application Factory
"""
import os
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS

db  = SQLAlchemy()
jwt = JWTManager()


def create_app(config_name: str | None = None) -> Flask:
    app = Flask(__name__)

    # ── Load config ────────────────────────────────────────────
    from app.config import config_by_name
    cfg = config_name or os.getenv("FLASK_ENV", "development")
    app.config.from_object(config_by_name.get(cfg, config_by_name["development"]))

    # ── Extensions ─────────────────────────────────────────────
    origins = app.config.get("CORS_ORIGINS", "*")
    CORS(app, origins=origins.split(",") if "," in origins else origins)
    db.init_app(app)
    jwt.init_app(app)

    # ── JWT callbacks ──────────────────────────────────────────
    @jwt.token_in_blocklist_loader
    def check_blocklist(jwt_header, jwt_payload: dict) -> bool:
        from app.models import TokenBlocklist
        return TokenBlocklist.query.filter_by(
            jti=jwt_payload["jti"]
        ).first() is not None

    @jwt.invalid_token_loader
    def invalid_token(reason: str):
        return jsonify({"error": f"Invalid token: {reason}"}), 401

    @jwt.expired_token_loader
    def expired_token(jwt_header, jwt_payload):
        return jsonify({"error": "Token expired. Please log in again."}), 401

    @jwt.unauthorized_loader
    def missing_token(reason: str):
        return jsonify({"error": "Authorization required."}), 401

    # ── CORS preflight ─────────────────────────────────────────
    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            return jsonify({}), 200

    @app.after_request
    def add_cors_headers(resp):
        resp.headers["Access-Control-Allow-Origin"]  = origins
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, DELETE, OPTIONS"
        return resp

    # ── Blueprints ─────────────────────────────────────────────
    from app.routes.auth   import auth_bp
    from app.routes.resume import resume_bp
    from app.routes.report import report_bp
    from app.routes.admin  import admin_bp

    app.register_blueprint(auth_bp,   url_prefix="/api/auth")
    app.register_blueprint(resume_bp, url_prefix="/api/resume")
    app.register_blueprint(report_bp, url_prefix="/api/report")
    app.register_blueprint(admin_bp,  url_prefix="/api/admin")

    # ── Health check ───────────────────────────────────────────
    @app.route("/api/health")
    def health():
        return jsonify({
            "status": "ok",
            "engine": "NLP v2",
            "ai_enabled": bool(os.getenv("ANTHROPIC_API_KEY")),
        }), 200

    # ── Create tables ──────────────────────────────────────────
    with app.app_context():
        db.create_all()

    return app
