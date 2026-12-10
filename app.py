import os
from concurrent.futures import ThreadPoolExecutor
import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request

load_dotenv()
app = Flask(__name__)
API_VERSION = "2023-04-01"
MAX_CHARS = 5000  # F0 tier: 5,120 characters per document


def cfg():
    ep = (os.getenv("AZURE_LANGUAGE_ENDPOINT") or "").rstrip("/")
    key = os.getenv("AZURE_LANGUAGE_KEY") or ""
    if not ep or not key or "YOUR" in ep or "YOUR" in key:
        return None, None
    return ep, key


class AzureError(Exception):
    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


def call_azure(kind, text, language=None, params=None):
    ep, key = cfg()
    if not ep:
        raise AzureError("Azure endpoint/anahtarı .env dosyasında tanımlı değil.", 500)
    doc = {"id": "1", "text": text}
    if language:
        doc["language"] = language
    else:
        doc["countryHint"] = ""
    body = {"kind": kind, "analysisInput": {"documents": [doc]}}
    if params:
        body["parameters"] = params
    try:
        r = requests.post(
            f"{ep}/language/:analyze-text?api-version={API_VERSION}",
            headers={"Ocp-Apim-Subscription-Key": key, "Content-Type": "application/json"},
            json=body, timeout=20)
    except requests.RequestException:
        raise AzureError("Azure servisine ulaşılamadı. Endpoint ve internet bağlantınızı kontrol edin.")
    if r.status_code in (401, 403):
        raise AzureError("Azure anahtarı geçersiz veya yetkisiz (401/403).", 502)
    if r.status_code == 429:
        raise AzureError("F0 kullanım sınırına ulaşıldı (429). Biraz bekleyip tekrar deneyin.", 429)
    if r.status_code == 404:
        raise AzureError("Endpoint bulunamadı (404). Endpoint adresini kontrol edin.", 502)
    if not r.ok:
        raise AzureError(f"Azure hatası ({r.status_code}).", 502)
    res = r.json().get("results", {})
    if res.get("errors"):
        err = res["errors"][0].get("error", {})
        raise AzureError(err.get("message", "Azure belgeyi işleyemedi."), 422)
    return res["documents"][0]


def run_safe(fn):
    try:
        return {"ok": True, "data": fn()}
    except AzureError as e:
        return {"ok": False, "error": str(e), "status": e.status}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze():
    payload = request.get_json(silent=True) or {}
    text = (payload.get("text") or "").strip()
    if not text:
        return jsonify(error="Lütfen analiz edilecek bir metin girin."), 400
    if len(text) > MAX_CHARS:
        return jsonify(error=f"Metin en fazla {MAX_CHARS} karakter olabilir."), 413
    if cfg()[0] is None:
        return jsonify(error="Azure endpoint/anahtarı .env dosyasında tanımlı değil."), 500

    lang = run_safe(lambda: call_azure("LanguageDetection", text))
    code = None
    if lang["ok"]:
        d = lang["data"]["detectedLanguage"]
        print("AZURE CONFIDENCE:", d.get("confidenceScore"))
        print("AZURE LANGUAGE:", d.get("name"))
        code = d.get("iso6391Name")
        lang["data"] = {"name": d.get("name"), "code": code, "confidence": d.get("confidenceScore")}
        if code in (None, "(Unknown)"):
            code = None

    def sentiment():
        d = call_azure("SentimentAnalysis", text, code or "en")
        return {"sentiment": d["sentiment"], "scores": d["confidenceScores"]}

    def phrases():
        return call_azure("KeyPhraseExtraction", text, code or "en")["keyPhrases"]

    def entities():
        d = call_azure("EntityRecognition", text, code or "en")
        return [{"text": e["text"], "category": e["category"], "confidence": e.get("confidenceScore")}
                for e in d["entities"]]

    with ThreadPoolExecutor(3) as ex:
        f = [ex.submit(run_safe, fn) for fn in (sentiment, phrases, entities)]
        s, k, n = [x.result() for x in f]

    results = {"language": lang, "sentiment": s, "keyPhrases": k, "entities": n}
    if all(not v["ok"] for v in results.values()):
        first = next(iter(results.values()))
        return jsonify(error=first["error"]), first.get("status", 502)
    return jsonify(results)


if __name__ == "__main__":
    app.run(debug=True)
