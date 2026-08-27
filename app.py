"""
app.py
------
Main application entry point for the Flask Gemini AI Chatbot Backend.
Initializes the Flask server, configures CORS, registers routes, and handles errors.
"""

import logging
from flask import Flask
from flask_cors import CORS
from config import Config
from routes import chat_bp
from utils.helpers import api_response

# Configure logging format
logging.basicConfig(
    level=logging.INFO,
    format="[%(asctime)s] %(levelname)s in %(module)s: %(message)s"
)
logger = logging.getLogger(__name__)


def create_app() -> Flask:
    """
    Application factory that configures and returns the Flask app instance.
    """
    app = Flask(__name__)

    # Validate configuration on startup
    Config.validate()

    # Enable Cross-Origin Resource Sharing (CORS) for all frontend origins
    # This allows your HTML/CSS/JS frontend (e.g., Live Server on port 5500, file://, etc.)
    # to communicate with the Flask API on port 5000.
    CORS(
        app,
        resources={r"/api/*": {"origins": "*"}},
        methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"]
    )

    # Register API blueprints
    app.register_blueprint(chat_bp)

    # --- Global Error Handlers ---

    @app.errorhandler(404)
    def handle_not_found(e):
        """Handle 404 Not Found errors with standard JSON response."""
        return api_response(
            success=False,
            data_or_message="The requested endpoint does not exist. Please check the URL.",
            status_code=404
        )

    @app.errorhandler(405)
    def handle_method_not_allowed(e):
        """Handle 405 Method Not Allowed errors."""
        return api_response(
            success=False,
            data_or_message="HTTP method not allowed for this endpoint.",
            status_code=405
        )

    @app.errorhandler(500)
    def handle_internal_server_error(e):
        """Handle 500 Internal Server Error."""
        logger.error("Internal Server Error: %s", str(e))
        return api_response(
            success=False,
            data_or_message="An internal server error occurred.",
            status_code=500
        )

    @app.route("/", methods=["GET"])
    def root():
        """Root endpoint displaying backend status and available endpoints."""
        return api_response(
            success=True,
            data_or_message={
                "message": "Flask Google Gemini AI Chatbot Backend is running!",
                "endpoints": {
                    "health": "/api/health [GET]",
                    "chat": "/api/chat [POST]",
                    "clear_chat": "/api/clear-chat [POST]"
                }
            },
            status_code=200
        )

    return app


# Create the Flask application instance
app = create_app()


if __name__ == "__main__":
    print("=" * 60)
    print(" 🤖 Google Gemini Flask AI Chatbot Backend")
    print(f" 🚀 Server running at: http://localhost:{Config.PORT}")
    print(f" 🧠 Gemini Model:     {Config.MODEL_NAME}")
    print(" 📡 Endpoints:")
    print(f"    - POST http://localhost:{Config.PORT}/api/chat")
    print(f"    - GET  http://localhost:{Config.PORT}/api/health")
    print(f"    - POST http://localhost:{Config.PORT}/api/clear-chat")
    print("=" * 60)

    app.run(
        host="0.0.0.0",
        port=Config.PORT,
        debug=Config.DEBUG
    )
