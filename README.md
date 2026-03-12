# Hackathon Project: HDL Converter

A full-stack web application with React frontend and Python Flask backend.

## Features

- **Upload**: Upload Excel files (.xlsx, .xls) or CSV files (.csv)
- **Convert**: Convert Excel/CSV data to HDL format
- **Download**: Download the converted HDL file

## Prerequisites

- Node.js and npm
- Python 3.7+
- pip

## Project Structure

```
hackathon/
├── backend/
│   ├── app.py           # Flask backend
│   └── requirements.txt # Python dependencies
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── App.js       # React component
    │   ├── App.css      # Styles
    │   └── index.js     # Entry point
    └── package.json     # Node dependencies
```

## Setup & Running

### 1. Backend Setup

```bash
cd hackathon/backend
pip install -r requirements.txt
python app.py
```

The backend will run on http://localhost:5000

### 2. Frontend Setup

Open a new terminal:

```bash
cd hackathon/frontend
npm install
npm start
```

The frontend will run on http://localhost:3000

## Excel File Format

The uploaded Excel file should have these columns:
| WorkerID | Name | Age | Department |
|----------|------|-----|-------------|
