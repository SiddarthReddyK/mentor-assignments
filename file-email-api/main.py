import os
import smtplib
from email.message import EmailMessage

from dotenv import load_dotenv
from email_validator import validate_email, EmailNotValidError
from fastapi import FastAPI, UploadFile, File, Form, HTTPException

load_dotenv()

print(bool(os.getenv("EMAIL_USER")), bool(os.getenv("EMAIL_PASSWORD")))

app = FastAPI(title="File and Email API")

@app.post("/extract")
async def extract_lines(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are allowed")

    raw = await file.read()
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File is not valid UTF-8 text")

    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if not lines:
        raise HTTPException(status_code=400, detail="File is empty")

    return {"filename": file.filename, "total_lines": len(lines), "lines": lines}

MAX_FILE_BYTES = 100_000

def send_email(to: str, subject: str, body: str):
    host = os.getenv("EMAIL_HOST")
    port = int(os.getenv("EMAIL_PORT", "587"))
    user = os.getenv("EMAIL_USER")
    password = os.getenv("EMAIL_PASSWORD")
    sender = os.getenv("EMAIL_FROM", "api@example.com")

    if not host:
        raise HTTPException(status_code=500, detail= "Email settings are missing on the server")

    msg = EmailMessage()
    msg["From"] = sender
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)
    print("DEBUG user/password present:", bool(user), bool(password))
    try:
        with smtplib.SMTP(host, port, timeout=10) as server:
            server.ehlo()
            if server.has_extn("starttls"):
                server.starttls()
                server.ehlo()
            if user and password:
                server.login(user, password)
            server.send_message(msg)
    except smtplib.SMTPAuthenticationError:
        raise HTTPException(status_code=502, detail="Email login failed. Check the email settings")
    except (smtplib.SMTPException, OSError) as e:
        raise HTTPException(status_code=502, detail=f"Could not send email: {e}")

@app.post("/send-email")
async def send_email_endpoint(
    to: str = Form(...),
    subject: str = Form(...),
    file: UploadFile = File(...),
):
    try:
        to = validate_email(to, check_deliverability=False).normalized
    except EmailNotValidError as e:
        raise HTTPException(status_code=400, detail=f"Invalid email address: {e}")

    if not file.filename.lower().endswith(".txt"):
        raise HTTPException(status_code=400, detail="Only .txt files are allowed")

    raw = await file.read()
    if len(raw) > MAX_FILE_BYTES:
        raise HTTPException(status_code=400, detail="File is too large (max 100 KB)")

    try:
        body = raw.decode("utf-8")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="File is not valid UTF-8 text")

    if not body.strip():
        raise HTTPException(status_code=400, detail="File is empty")

    send_email(to, subject, body)
    return {"status": "sent", "to": to, "subject": subject, "filename": file.filename}