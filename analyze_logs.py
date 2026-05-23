import os
from dotenv import load_dotenv
from pydantic import BaseModel
from openai import OpenAI
load_dotenv() # This loads the variables from .env

# Initialize the OpenAI client (make sure your OPENAI_API_KEY environment variable is set)
client = OpenAI(api_key=os.environ.get("OPENAI_API_KEY"))

# Define the exact JSON structure we want the AI to return using Pydantic
class LogResolution(BaseModel):
    summary: str
    root_cause: str
    recommended_fix: str

def parse_error_logs(filename="production_error.log"):
    """Reads the log file and extracts only the ERROR lines."""
    errors = []
    try:
        with open(filename, "r") as f:
            for line in f:
                if "[ERROR]" in line:
                    errors.append(line.strip())
        return "\n".join(errors)
    except FileNotFoundError:
        return "Log file not found."

def analyze_with_ai(error_text):
    """Sends the error logs to OpenAI and forces a structured JSON response."""
    if not error_text:
        print("No errors found to analyze.")
        return None

    print("Analyzing logs with AI...\n")
    
    response = client.beta.chat.completions.parse(
        model="gpt-4o-2024-08-06", # Ensure you use a model snapshot that supports Structured Outputs
        messages=[
            {
                "role": "system",
                "content": "You are an expert DevOps engineer. Analyze the provided error logs and determine the core issue. Provide a plain-English summary, the technical root cause, and the exact commands or code needed to fix it."
            },
            {
                "role": "user",
                "content": f"Here are the recent production errors:\n{error_text}"
            }
        ],
        response_format=LogResolution,
    )

    # The parsed response is perfectly formatted to our Pydantic model
    result = response.choices[0].message.parsed
    
    print("--- AI DIAGNOSTIC REPORT ---")
    print(f"Summary: {result.summary}")
    print(f"Root Cause: {result.root_cause}")
    print(f"Recommended Fix:\n{result.recommended_fix}")

    return result

if __name__ == "__main__":
    error_logs = parse_error_logs()
    analyze_with_ai(error_logs)