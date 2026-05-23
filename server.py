from flask import Flask, request, jsonify
from flask_cors import CORS
from analyze_logs import analyze_with_ai, parse_error_logs 

app = Flask(__name__)
CORS(app) 

@app.route('/api/analyze', methods=['POST'])
def analyze():
    try:
        # Dynamically accept a target file from the request JSON payload
        request_data = request.get_json(silent=True) or {}
        target_file = request_data.get('log_file', 'production_error.log')
        
        # Security guard block against directory traversal attacks
        if ".." in target_file:
            return jsonify({"error": "Invalid file path scope constraint violated."}), 400

        error_logs = parse_error_logs(target_file)
        
        if not error_logs or error_logs == "Log file not found.":
            return jsonify({"error": f"Target file [{target_file}] not found on disk."}), 404

        # Run your OpenAI pipeline
        result = analyze_with_ai(error_logs)
        
        # Send the structured JSON back to React
        return jsonify({
            "summary": result.summary,
            "root_cause": result.root_cause,
            "recommended_fix": result.recommended_fix
        })
        
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("Starting Python API Server on port 5001...")
    app.run(port=5001, debug=True)