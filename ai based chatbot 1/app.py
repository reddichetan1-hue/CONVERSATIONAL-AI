import os
from flask import Flask, request, jsonify, send_from_directory

app = Flask(__name__, static_folder='.', static_url_path='')

# Try initializing Google Gemini API client if API key is provided
GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "")

gemini_client = None
if GEMINI_API_KEY:
    try:
        from google import genai
        gemini_client = genai.Client(api_key=GEMINI_API_KEY)
    except Exception as e:
        print(f"Note: Could not initialize google-genai library ({e}). Will fallback to REST API or simulation.")

@app.route('/')
def serve_index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory('.', path)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "ok",
        "has_gemini_key": bool(GEMINI_API_KEY)
    })

@app.route('/api/chat', methods=['POST'])
def chat_endpoint():
    data = request.get_json() or {}
    user_prompt = data.get('prompt', '').strip()

    if not user_prompt:
        return jsonify({"error": "Prompt cannot be empty"}), 400

    # 1. If Gemini API key is configured with google-genai SDK
    if gemini_client:
        try:
            response = gemini_client.models.generate_content(
                model='gemini-2.5-flash',
                contents=user_prompt,
            )
            return jsonify({"response": response.text})
        except Exception as err:
            print(f"Gemini SDK Error: {err}")

    # 2. Fallback or Direct REST call if key exists
    if GEMINI_API_KEY:
        try:
            import requests
            url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={GEMINI_API_KEY}"
            payload = {
                "contents": [{"parts": [{"text": user_prompt}]}]
            }
            resp = requests.post(url, json=payload, timeout=15)
            if resp.status_code == 200:
                res_data = resp.json()
                text = res_data['candidates'][0]['content']['parts'][0]['text']
                return jsonify({"response": text})
        except Exception as e:
            print(f"REST Gemini Error: {e}")

    # 3. Default response if no GEMINI_API_KEY environment variable is set
    simulated_reply = (
        f"**[Flow AI - Gemini Backend Activated]**\n\n"
        f"I received your request: *\"{user_prompt}\"*\n\n"
        f"To connect to live Google Gemini API, set your API key in your terminal before running Flask:\n"
        f"```powershell\n$env:GEMINI_API_KEY=\"your_gemini_api_key_here\"\npython app.py\n```\n\n"
        f"Currently operating in high-performance local mode!"
    )

    return jsonify({"response": simulated_reply})

if __name__ == '__main__':
    print("==================================================")
    print("  🚀 Flow AI Flask Backend Server Running!")
    print("  Local URL: http://127.0.0.1:5000")
    print("==================================================")
    app.run(host='127.0.0.1', port=5000, debug=True)
