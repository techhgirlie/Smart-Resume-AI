"""Auth routes — signup, login, logout, profile."""
import re
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, jwt_required, get_jwt_identity, get_jwt
)
import bcrypt
from app import db
from app.models import User, AnalysisResult, TokenBlocklist

auth_bp = Blueprint("auth", __name__)


def _hash(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()


def _verify(pw: str, hashed: str) -> bool:
    return bcrypt.checkpw(pw.encode(), hashed.encode())


@auth_bp.route("/signup", methods=["POST"])
def signup():
    d    = request.get_json(silent=True) or {}
    name = (d.get("name") or "").strip()
    em   = (d.get("email") or "").strip().lower()
    pw   = d.get("password") or ""

    if not name:
        return jsonify({"error": "Name is required."}), 400
    if not re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", em):
        return jsonify({"error": "A valid email address is required."}), 400
    if len(pw) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400
    if User.query.filter_by(email=em).first():
        return jsonify({"error": "That email is already registered."}), 409

    user = User(name=name, email=em, password=_hash(pw))
    db.session.add(user)
    db.session.commit()

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    d  = request.get_json(silent=True) or {}
    em = (d.get("email") or "").strip().lower()
    pw = d.get("password") or ""

    user = User.query.filter_by(email=em).first()
    if not user or not _verify(pw, user.password):
        return jsonify({"error": "Invalid email or password."}), 401

    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.route("/logout", methods=["POST"])
@jwt_required()
def logout():
    jti = get_jwt()["jti"]
    db.session.add(TokenBlocklist(jti=jti))
    db.session.commit()
    return jsonify({"message": "Logged out successfully."}), 200


@auth_bp.route("/profile", methods=["GET"])
@jwt_required()
def profile():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "User not found."}), 404

    info = user.to_dict()
    info["analyses_count"] = AnalysisResult.query.filter_by(user_id=user.id).count()
    return jsonify(info), 200


@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user = User.query.get(int(get_jwt_identity()))
    if not user:
        return jsonify({"error": "User not found."}), 404

    d    = request.get_json(silent=True) or {}
    name = (d.get("name") or "").strip()
    if name:
        user.name = name

    new_pw = d.get("new_password") or ""
    cur_pw = d.get("current_password") or ""
    if new_pw:
        if not _verify(cur_pw, user.password):
            return jsonify({"error": "Current password is incorrect."}), 403
        if len(new_pw) < 6:
            return jsonify({"error": "New password must be at least 6 characters."}), 400
        user.password = _hash(new_pw)

    db.session.commit()
    return jsonify({"message": "Profile updated.", "user": user.to_dict()}), 200
