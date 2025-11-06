"""
ML/AI support for Nocturne SIEM.
In future: load ML models to analyze/score alerts.
Currently: contains stubs.
"""

from typing import Tuple
import re

KEYWORD_WEIGHTS = {
    r"\bmalware\b": 3.0,
    r"\bransomware\b": 5.0,
    r"\bexploit\b": 4.0,
    r"\bbrute[- ]?force\b": 3.5, # General brute force
    r"\bsuspicious\b": 1.5,
    r"\bunauthorized\b": 3.0,
    # Web Attack Patterns
    r"\bsql[- ]?injection\b": 4.5,
    r"\bxss\b": 2.5, # Cross-Site Scripting
    r"\bcross[- ]?site[- ]?scripting\b": 3.0, # More explicit XSS
    r"\bpath[- ]?traversal\b": 4.0,
    r"\bdirectory[- ]?traversal\b": 4.0, # Synonym for path traversal
    r"\bcommand[- ]?injection\b": 4.0,
    r"\bremote[- ]?code[- ]?execution\b": 5.0, # Critical web vulnerability
    r"\bfile[- ]?inclusion\b": 3.5,
    r"\bcredential[- ]?stuffing\b": 3.0, # Related to login details compromise
    r"\bbroken[- ]?authentication\b": 3.5,
    r"\bcsrf\b": 2.0, # Cross-Site Request Forgery
    r"\bssrf\b": 3.0, # Server-Side Request Forgery
    # Application & User Behavior Patterns
    r"\bfailed[- ]?login\b": 1.0, # Low score for a single failed login
    r"\bmultiple[- ]?failed[- ]?logins\b": 3.0, # Higher score for repeated failures
    r"\bpermission[- ]?denied\b": 2.0, # User trying to access something they shouldn't
    r"\badmin[- ]?login\b": 0.5, # Very low score, but good for auditing
}

def analyze_threat(text: str) -> Tuple[float, str]:
    """
    Simple rule-based threat scorer. Returns (score, explanation).
    Score is normalized 0-100.
    """
    if not text:
        return 0.0, "No description provided."

    score_raw = 0.0
    matches = []
    txt = text.lower()

    for pattern, weight in KEYWORD_WEIGHTS.items():
        if re.search(pattern, txt):
            score_raw += weight
            matches.append(pattern)

    # heuristics
    if len(txt) > 200:
        score_raw += 1.0
        matches.append("long_description")
    if "!" in txt:
        score_raw += 0.5
        matches.append("exclamations")

    # normalize to 0-100 (scale factor chosen so typical raw scores map into 0-100)
    score = min(100.0, (score_raw / 10.0) * 100.0)

    explanation = f"Matched patterns: {', '.join(matches) if matches else 'none'}. Raw score: {score_raw:.2f}. Normalized score: {score:.1f}/100."
    return score, explanation
