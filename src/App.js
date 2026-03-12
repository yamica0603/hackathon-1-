import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle");
  const [progress, setProgress] = useState(0);
  const [metrics, setMetrics] = useState({
    cycles_before: 0,
    cycles_after: 0,
    optimization: 0,
  });

  useEffect(() => {
    let interval;
    if (status === "converting") {
      interval = setInterval(async () => {
        try {
          const res = await axios.get("http://localhost:5000/progress");
          setProgress(res.data.percent);
          setMetrics({
            cycles_before: res.data.cycles_before,
            cycles_after: res.data.cycles_after,
            optimization: res.data.optimization,
          });
          if (res.data.percent >= 100) {
            setStatus("done");
          }
        } catch (err) {
          console.error(err);
        }
      }, 500);
    }
    return () => clearInterval(interval);
  }, [status]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setStatus("ready");
  };

  const handleUpload = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    await axios.post("http://localhost:5000/upload", formData);
    setStatus("ready");
  };

  const handleConvert = async () => {
    setStatus("converting");
    setProgress(0);
    try {
      await axios.post("http://localhost:5000/convert");
    } catch (err) {
      console.error(err);
      setStatus("error");
    }
  };

  const handleDownload = async () => {
    window.open("http://localhost:5000/download", "_blank");
  };

  const circumference = 2 * Math.PI * 90;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="dashboard">
      <header className="header">
        <h2>ST MICROELECTRONICS</h2>
        <p>HOST-TO-SYSTEM COMM INTERFACE</p>
      </header>
      <div className="main-grid">
        <div className="conversion-panel">
          <div className="circle-container">
            <svg className="progress-ring" width="220" height="220">
              <circle className="ring-bg" cx="110" cy="110" r="90" />
              <circle
                className="ring-progress"
                cx="110"
                cy="110"
                r="90"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
              />
            </svg>
            <div className="circle-text">
              <h1>{progress}%</h1>
              <p>Progress</p>
            </div>
          </div>
          <div className="status">
            {status === "idle" && "Select a file to begin"}
            {status === "ready" && "File ready - Click Convert"}
            {status === "converting" && "Converting..."}
            {status === "done" && "Conversion complete!"}
            {status === "error" && "Error occurred"}
          </div>
          <input type="file" accept=".csv" onChange={handleFileChange} />
          <div className="button-row">
            <button onClick={handleUpload} disabled={!file}>
              Upload
            </button>
            <button
              className="convert"
              onClick={handleConvert}
              disabled={status !== "ready"}
            >
              Convert
            </button>
            <button onClick={handleDownload} disabled={status !== "done"}>
              Download
            </button>
          </div>
        </div>
        <div className="metrics-panel">
          <h3 className="metrics-title">Performance Metrics</h3>
          <div className="cycle-bar"></div>
          <div className="metric-cards">
            <div className="metric-card">
              <p className="metric-label">Cycles Before</p>
              <h4 className="metric-value">{metrics.cycles_before}</h4>
            </div>
            <div className="metric-card">
              <p className="metric-label">Cycles After</p>
              <h4 className="metric-value">{metrics.cycles_after}</h4>
            </div>
            <div className="metric-card">
              <p className="metric-label">Optimization</p>
              <h4 className="metric-value optimization">
                {metrics.optimization}%
              </h4>
            </div>
            <div className="metric-card">
              <p className="metric-label">Status</p>
              <h4 className="metric-value">{status}</h4>
            </div>
          </div>
          <div className="process-stream">
            <h4 className="process-title">Process Stream</h4>
            <span className="process-text">
              {status === "idle" && "Waiting for file upload..."}
              {status === "ready" && "File uploaded. Ready to convert."}
              {status === "converting" && `Processing... ${progress}% complete`}
              {status === "done" && "HDL conversion completed successfully!"}
              {status === "error" && "Error during conversion"}
            </span>
          </div>
        </div>
      </div>
      <footer>NODE: 192.168.1.104 | SECURE SESSION</footer>
    </div>
  );
}

export default App;
