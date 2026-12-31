# Appointment Booking & Reminder System

An n8n workflow that takes an appointment booking, writes a friendly AI confirmation, saves it to Google Sheets, and emails the customer — with reminder data ready to send.

## What it does

1. A booking arrives through a webhook (or the built-in demo trigger with a sample appointment).
2. The workflow reads the customer name, service, date and time.
3. An AI model (Groq) writes a warm, professional confirmation message.
4. The booking is saved to a Google Sheet so the business has a clear schedule.
5. A confirmation email is sent to the customer through Gmail.
6. Reminder details are prepared so a reminder can be sent before the appointment.

## Features

- AI-written confirmations, no manual typing
- Every booking logged in Google Sheets
- Customer confirmation email included
- Fits clinics, salons, consultants and service businesses

## Tools

n8n · Groq AI · Gmail · Google Sheets · Webhooks

## Setup

1. Import `workflow.json` into n8n (Workflows → Import from File).
2. Add your Groq API key as an HTTP Header Auth credential on the **AI Confirmation Writer** node.
3. Connect Gmail for the confirmation email.
4. Connect Google Sheets and select your spreadsheet.
5. Test with the demo trigger, then point your booking form to the webhook URL.

---

**Author:** Muhammad Abubakkar Siddiqui — ABS AI Automation  
**Hire me on Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents

## Hire Me

- **Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents
- **Upwork:** https://www.upwork.com/freelancers/~01a8d62856ac1454fe
- **Freelancer:** https://www.freelancer.com/u/absaiautomation

---

Built by **Muhammad Abubakkar Siddiqui — ABS AI Automation**, Sargodha, Pakistan.
