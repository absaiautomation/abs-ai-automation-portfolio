# Local Business Lead Finder

An n8n workflow that finds local businesses without a website and prepares a personalised outreach message for each lead — automatically.

## What it does

1. You set the city, business category and search radius.
2. The workflow searches OpenStreetMap (free Overpass API) for matching businesses.
3. It filters out businesses that already have a website and removes big chains.
4. Each lead is scored (phone, address and opening hours increase the score) and a Google Maps link is added.
5. An AI model (Groq) writes a short, personalised outreach message for every lead.
6. Leads and messages are saved to a Google Sheet, ready for follow-up.

## Features

- Free data source — no paid lead database needed
- Lead scoring so the best prospects come first
- AI-written outreach message per business
- Google Sheets output with name, phone, address, Maps link and status

## Tools

n8n · OpenStreetMap Overpass API · Groq AI · Google Sheets

## Setup

1. Import `workflow.json` into n8n (Workflows → Import from File).
2. Open the **Search Settings** node and set your city, coordinates, category and radius.
3. Add your Groq API key as an HTTP Header Auth credential on the **AI Outreach Message (Groq)** node.
4. Connect your Google Sheets account and select your spreadsheet in the **Save Leads to Google Sheets** node.
5. Run the workflow and check your sheet.

---

**Author:** Muhammad Abubakkar Siddiqui — ABS AI Automation  
**Hire me on Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents

## Hire Me

- **Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents
- **Upwork:** https://www.upwork.com/freelancers/~01a8d62856ac1454fe
- **Freelancer:** https://www.freelancer.com/u/absaiautomation

---

Built by **Muhammad Abubakkar Siddiqui — ABS AI Automation**, Sargodha, Pakistan.
