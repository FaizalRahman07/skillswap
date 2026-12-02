"""SkillSwap API package."""

from dotenv import find_dotenv, load_dotenv

# Load backend/.env before any module reads os.environ (DB URL, secret, CORS).
load_dotenv(find_dotenv())

__version__ = "1.0.0"
