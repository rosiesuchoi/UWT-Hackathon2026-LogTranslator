import random
import time
from datetime import datetime, timedelta

def generate_mock_logs(filename="production_error.log", num_lines=50):
    error_types = [
        "DatabaseConnectionException: Timeout waiting for idle object",
        "NullPointerException: Attempt to invoke virtual method on a null object reference",
        "OutOfMemoryError: Java heap space",
        "TimeoutException: Connection to downstream service failed"
    ]
    
    with open(filename, "w") as f:
        for _ in range(num_lines):
            # Generate a timestamp from the last 24 hours
            time_offset = random.randint(0, 86400)
            timestamp = (datetime.now() - timedelta(seconds=time_offset)).strftime("%Y-%m-%d %H:%M:%S")
            
            # 80% chance of an INFO log, 20% chance of an ERROR
            if random.random() > 0.2:
                log_level = "INFO"
                message = "Request processed successfully."
            else:
                log_level = "ERROR"
                message = random.choice(error_types)
                
            f.write(f"[{timestamp}] [{log_level}] [MainThread] {message}\n")
            
    print(f"Generated {num_lines} lines of mock logs in {filename}")

if __name__ == "__main__":
    generate_mock_logs()