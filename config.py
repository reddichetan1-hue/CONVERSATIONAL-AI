"""
config.py
---------
Configuration management for the Flask Gemini Backend.
Loads environment variables from .env file and provides default settings.
"""

import os
from dotenv import load_dotenv

# Load variables from .env file into environment
load_dotenv()


class Config:
    """Application configuration settings."""

    # Google Gemini API Key
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()

    # Gemini Model configuration (Default: gemini-1.5-flash for fast, high-quality responses)
    MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-1.5-flash").strip()

    # Flask Server Settings
    PORT = int(os.getenv("PORT", 5000))
    DEBUG = os.getenv("FLASK_DEBUG", "True").lower() in ("true", "1", "yes")

    # System instruction defining the personality and behavior of the AI chatbot
    SYSTEM_INSTRUCTION = (
        "You are a helpful, friendly, and intelligent AI assistant. "
        "Provide clear, accurate, engaging, and well-formatted answers to the user. "
        "Use Markdown formatting (bullet points, bold text, code blocks) where appropriate "
        "to make your explanations easy to read and understand."
    )

    # Generation parameters for Gemini model
    GENERATION_CONFIG = {
        "temperature": 0.7,
        "top_p": 0.95,
        "top_k": 40,
        "max_output_tokens": 2048,
    }

    @classmethod
    def validate(cls):
        """Check if essential configuration variables are properly set."""
        if not cls.GEMINI_API_KEY or cls.GEMINI_API_KEY == "your_gemini_api_key_here":
            print(
                "\n[WARNING] GEMINI_API_KEY is not set or is using placeholder in .env!"
            )
            print(
                "[WARNING] Please obtain a free API key at https://aistudio.google.com/ and set it in your .env file.\n"
            )
            return False
        return True
