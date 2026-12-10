# ☁️ Smart Text Analyzer
### Cloud-Based NLP Application with Flask & Azure AI Language

A web-based Natural Language Processing (NLP) application that analyzes text using Microsoft Azure AI Language services. The application allows users to explore sentiment, detect languages, extract key phrases, and identify named entities through a simple and interactive interface.

---

## ✨ Features

| Feature | Description |
|---|---|
| 😊 Sentiment Analysis | Identifies whether the text is Positive, Negative, Neutral, or Mixed. |
| 🌍 Language Detection | Detects the dominant language of the submitted text. |
| 🔑 Key Phrase Extraction | Extracts the most important words and phrases. |
| 🏷️ Named Entity Recognition | Identifies people, locations, organizations, dates, and other entities. |

## 🖥️ Technologies Used

- **Python 3.13** – Backend programming language
- **Flask** – Web application framework
- **Microsoft Azure AI Language** – NLP services
- **HTML5 & CSS3** – Frontend structure and design
- **JavaScript** – Interactive functionality
- **REST API** – Communication with Azure
- **python-dotenv** – Secure environment variable management
- **Requests** – HTTP requests to Azure

## 🏗️ System Architecture

The application follows a simple cloud-based architecture:

1. The user enters text through the web interface.
2. JavaScript sends the text to the Flask backend.
3. Flask validates the input and communicates with Azure AI Language.
4. Azure processes the text using NLP services.
5. The results are returned to Flask.
6. The frontend displays the analysis results.

**Architecture flow:**

`User → Web Interface → Flask Backend → Azure AI Language → Results`

## 📂 Project Structure

```text
Smart-Text-Analyzer/
│
├── app.py
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
│
├── templates/
│   └── index.html
│
└── static/
    ├── css/
    │   └── style.css
    │
    └── js/
        └── script.js
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/amrakurtabegu/Smart-Text-Analyzer.git
```

### 2. Open the project directory

```bash
cd Smart-Text-Analyzer
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

Activate it:

**Windows:**
```bash
venv\Scripts\activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Azure credentials

Create a `.env` file in the root directory of the project.

Use `.env.example` as a reference:

```env
AZURE_LANGUAGE_ENDPOINT=your_azure_endpoint
AZURE_LANGUAGE_KEY=your_azure_api_key
```

Replace the placeholder values with your Azure AI Language resource credentials.

**Important:** Never upload your `.env` file or expose your Azure API key publicly.

### 6. Run the application

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

## ☁️ Azure Configuration

The project uses Microsoft Azure AI Language through its REST API.

- **Service:** Azure AI Language
- **API Version:** 2023-04-01
- **Pricing Tier:** Free (F0)
- **Integration:** REST API
- **Authentication:** Azure subscription key

The API key and endpoint are stored in environment variables for security.

## 🧪 Testing

The application can be tested using different types of text:

- Positive sentences to test sentiment analysis.
- Negative sentences to evaluate negative sentiment.
- Neutral sentences for objective information.
- Mixed-language text to test dominant language detection.
- Text containing people, dates, places, and organizations to test entity recognition.

**Note:** Language Detection identifies the dominant language and its confidence score. It does not calculate the percentage of each language in mixed-language text.

## 🔐 Security

- Azure credentials are stored in `.env`.
- `.env` is excluded from Git using `.gitignore`.
- `.env.example` provides the required configuration structure without exposing secrets.
- API credentials should never be committed to a public repository.

## 🎯 Project Objective

The main objective of this project is to demonstrate how cloud-based NLP services can be integrated into a Python web application.

Instead of running a local machine learning model, the application sends text to Microsoft Azure AI Language and receives the analysis results through its REST API.

## 👩‍💻 Developer

**Amra Kurtabegu**  
Computer Engineering Student  
Selçuk University

---

⭐ If you find this project interesting, feel free to explore the repository!
