from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend communication

# Mock CRM API Settings
CRM_API_URL = "https://hooks.zapier.com/mock-crm-endpoint" # Replace with actual CRM webhook or API
API_KEY = os.environ.get("CRM_API_KEY", "mock_key")

@app.route('/api/leads', methods=['POST'])
def handle_lead():
    data = request.json
    
    # Basic Validation
    if not data or not data.get('email') or not data.get('name'):
        return jsonify({"error": "Missing required fields"}), 400
    
    # Transform data for CRM
    lead_payload = {
        "first_name": data.get('name').split(' ')[0],
        "last_name": ' '.join(data.get('name').split(' ')[1:]) if ' ' in data.get('name') else '',
        "email": data.get('email'),
        "company": data.get('company', 'Not Provided'),
        "message": data.get('message', ''),
        "source": "RevOps Landing Page"
    }
    
    # In a real scenario, we would send this to the CRM
    # try:
    #     response = requests.post(CRM_API_URL, json=lead_payload, headers={"Authorization": f"Bearer {API_KEY}"})
    #     response.raise_for_status()
    # except Exception as e:
    #     return jsonify({"error": f"Failed to send to CRM: {str(e)}"}), 500
    
    print(f"Received Lead: {lead_payload}")
    
    return jsonify({
        "status": "success",
        "message": "Lead captured and sent to CRM",
        "received_data": lead_payload
    }), 201

if __name__ == '__main__':
    app.run(debug=True, port=5000)
