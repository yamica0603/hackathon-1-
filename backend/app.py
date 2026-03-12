from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import pandas as pd
import time
import os

app = Flask(__name__)
CORS(app)

UPLOAD = "input.csv"
OUTPUT = "output.csv"

# Root route to check if server is running
@app.route("/")
def index():
    return {"status": "running", "message": "ST Microelectronics Hackathon API is running"}

progress = {
    "percent": 0,
    "cycles_before": 0,
    "cycles_after": 0,
    "optimization": 0
}


@app.route("/upload", methods=["POST"])
def upload():
    file = request.files["file"]
    file.save(UPLOAD)
    return {"status": "uploaded"}


@app.route("/convert", methods=["POST"])
def convert():
    global progress
    
    # Check if upload file exists
    if not os.path.exists(UPLOAD):
        return {"status": "error", "message": "No file uploaded yet"}, 400
    
    progress["percent"] = 0

    try:
        df = pd.read_csv(UPLOAD)
    except Exception as e:
        return {"status": "error", "message": f"Error reading CSV: {str(e)}"}, 400

    # Check required columns
    if "address" not in df.columns or "data" not in df.columns:
        return {"status": "error", "message": "CSV must have 'address' and 'data' columns"}, 400

    addresses = df["address"].tolist()
    data = df["data"].tolist()

    cycles_before = len(addresses) * 16

    packets = []

    i = 0
    n = len(addresses)

    while i < n:
        start = addresses[i]
        block = [data[i]]

        j = i + 1

        while j < n and addresses[j] == addresses[j - 1] + 1:
            block.append(data[j])
            j += 1

        packets.append((start, block))
        i = j

    cycles_after = 0
    
    # Calculate progress increment per packet
    progress_increment = 100 / len(packets) if len(packets) > 0 else 100

    for p in packets:
        cycles_after += 16
        time.sleep(0.2)
        progress["percent"] = min(int(progress_increment * (packets.index(p) + 1)), 100)

    optimized = (cycles_before - cycles_after) / cycles_before * 100 if cycles_before > 0 else 0

    progress["cycles_before"] = cycles_before
    progress["cycles_after"] = cycles_after
    progress["optimization"] = round(optimized, 2)
    progress["percent"] = 100

    out = []

    for start, block in packets:
        out.append({
            "start_address": start,
            "length": len(block),
            "data": block
        })

    pd.DataFrame(out).to_csv(OUTPUT, index=False)

    return {"status": "done"}


@app.route("/progress")
def get_progress():
    return jsonify(progress)


@app.route("/download")
def download():
    return send_file(OUTPUT, as_attachment=True)


if __name__ == "__main__":
    app.run(debug=True)

