"""
routes/chat.py
--------------
Flask Blueprint defining the API endpoints for the AI Chatbot backend:
- POST /api/chat       : Sends a message to Gemini and returns AI response
- GET  /api/health     : Health check to verify server status
- POST /api/clear-chat : Resets the conversation session context
"""

import logging
from flask import Blueprint, request
from config import Config
from services import gemini_service
from utils.helpers import api_response, validate_chat_input, sanitize_text

logger = logging.getLogger(__name__)

# Create the Chat Blueprint with url_prefix '/api'
chat_bp = Blueprint("chat", __name__, url_prefix="/api")


@chat_bp.route("/health", methods=["GET"])
def health_check():
    """
    Health check endpoint to verify that the Flask backend is operational.
    
    Returns:
        JSON response with server health status and active model.
    """
    is_key_configured = bool(Config.GEMINI_API_KEY and Config.GEMINI_API_KEY != "your_gemini_api_key_here")
    
    return api_response(
        success=True,
        data_or_message={
            "status": "healthy",
            "service": "Flask Gemini AI Chatbot Backend",
            "model": Config.MODEL_NAME,
            "api_key_configured": is_key_configured
        },
        status_code=200
    )


@chat_bp.route("/chat", methods=["POST"])
def chat():
    """
    Chat endpoint to process user messages using Google Gemini API.
    
    Expected Request Body (JSON):
    {
        "message": "Hello, how does photosynthesis work?",
        "session_id": "default" (optional)
    }

    Response (JSON):
    {
        "success": true,
        "response": "Photosynthesis is the process by which green plants..."
    }
    """
    # 1. Parse incoming JSON request
    try:
        data = request.get_json(silent=True)
    except Exception:
        return api_response(
            success=False,
            data_or_message="Malformed JSON in request body.",
            status_code=400
        )

    # 2. Validate the request payload
    is_valid, error_msg = validate_chat_input(data)
    if not is_valid:
        return api_response(
            success=False,
            data_or_message=error_msg,
            status_code=400
        )

    # 3. Extract and sanitize input parameters
    raw_message = data.get("message", "")
    user_message = sanitize_text(raw_message)
    session_id = data.get("session_id", "default")
    if not isinstance(session_id, str) or not session_id.strip():
        session_id = "default"

    # 4. Generate AI response via Gemini Service
    try:
        ai_response = gemini_service.send_message(
            message=user_message,
            session_id=session_id.strip()
        )
        return api_response(
            success=True,
            data_or_message=ai_response,
            status_code=200
        )

    except ValueError as val_err:
        # Configuration error or invalid input/key
        logger.warning("Chat validation error: %s", str(val_err))
        return api_response(
            success=False,
            data_or_message=str(val_err),
            status_code=400
        )

    except RuntimeError as run_err:
        # Gemini API error, rate limits, or network failures
        logger.error("Chat runtime error: %s", str(run_err))
        return api_response(
            success=False,
            data_or_message=str(run_err),
            status_code=502
        )

    except Exception as exc:
        # Unexpected server error
        logger.exception("Unexpected server error during chat processing: %s", str(exc))
        return api_response(
            success=False,
            data_or_message="An internal server error occurred while processing your request.",
            status_code=500
        )


@chat_bp.route("/clear-chat", methods=["POST"])
def clear_chat():
    """
    Clears the current conversation history for the session.

    Optional Request Body (JSON):
    {
        "session_id": "default" (optional)
    }

    Response (JSON):
    {
        "success": true,
        "message": "Conversation history cleared successfully."
    }
    """
    data = request.get_json(silent=True) or {}
    session_id = data.get("session_id", "default")
    if not isinstance(session_id, str) or not session_id.strip():
        session_id = "default"

    try:
        gemini_service.clear_chat_history(session_id=session_id.strip())
        return api_response(
            success=True,
            data_or_message={"message": "Conversation history cleared successfully."},
            status_code=200
        )
    except Exception as exc:
        logger.exception("Failed to clear chat history: %s", str(exc))
        return api_response(
            success=False,
            data_or_message="Failed to clear conversation history.",
            status_code=500
        )
