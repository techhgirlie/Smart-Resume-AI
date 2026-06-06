"""
Optional Claude AI enhancement layer.
Called only when ANTHROPIC_API_KEY is set AND ?use_ai=true in the request.
The core NLP analysis in ats_engine.py works entirely without this.
"""
import os
import json
import logging

logger = logging.getLogger(__name__)


def enhance_with_claude(text: str, role: str, base: dict) -> dict:
    """
    Appends 2-3 advanced Claude-generated suggestions to the NLP result.
    Falls back gracefully — if Claude is unavailable the NLP result is returned unchanged.
    """
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        return base

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=api_key)

        prompt = (
            f"You are an expert resume coach reviewing an ATS analysis for a '{role}' candidate.\n\n"
            f"Existing NLP analysis:\n"
            f"  ATS Score  : {base['ats_score']}/100\n"
            f"  Role Match : {base['role_match']}%\n"
            f"  Missing    : {', '.join(base['missing_skills'][:5])}\n"
            f"  Weak verbs : {', '.join((base.get('_meta') or {}).get('weak_verbs', []))}\n\n"
            f"Resume excerpt (first 1500 chars):\n{text[:1500]}\n\n"
            f"Provide exactly 2 ADDITIONAL expert-level suggestions not already in the analysis.\n"
            f"Focus on nuanced, role-specific, recruiter-level insights.\n"
            f"Return ONLY valid JSON — no markdown, no explanation:\n"
            f'{{"extra": [{{"category": "string", "severity": "low", "message": "string"}}]}}'
        )

        msg = client.messages.create(
            model      = "claude-sonnet-4-20250514",
            max_tokens = 512,
            messages   = [{"role": "user", "content": prompt}],
        )

        raw   = msg.content[0].text.strip()
        raw   = raw.replace("```json", "").replace("```", "").strip()
        extra = json.loads(raw).get("extra", [])

        if isinstance(extra, list):
            base["suggestions"] = (base["suggestions"] + extra)[:12]

    except Exception as exc:
        logger.warning("Claude enhancement skipped: %s", exc)

    return base
