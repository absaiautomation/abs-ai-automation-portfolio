# AI Review Reply System

An n8n workflow that reads a customer review, writes a polite AI reply in the right tone, alerts the owner on low ratings, and logs everything to Google Sheets.

## What it does

1. A review arrives through a webhook (or the built-in demo trigger with a sample review).
2. The workflow reads the review text, rating and customer name.
3. An AI model (OpenRouter) writes a professional reply that matches the rating — grateful for good reviews, apologetic and solution-focused for bad ones.
4. If the rating is low, the owner gets an alert email immediately.
5. The review and reply are saved to a Google Sheet for record.
6. The reply is sent back through the webhook response, ready to post.

## Features

- Rating-aware tone, so unhappy customers get extra care
- Instant owner alert for low ratings
- Full review log in Google Sheets
- Works with any review source that can send a webhook

## Tools

n8n · OpenRouter AI · Gmail · Google Sheets · Webhooks

## Setup

1. Import `workflow.json` into n8n (Workflows → Import from File).
2. Add your OpenRouter API key as an HTTP Header Auth credential on the **AI Reply Writer** node.
3. Connect Gmail and set the owner email in the **Owner Alert Email** node.
4. Connect Google Sheets and select your spreadsheet.
5. Test with the demo trigger, then connect your review source to the webhook URL.

---

**Author:** Muhammad Abubakkar Siddiqui — ABS AI Automation  
**Hire me on Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents

## Hire Me

- **Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents
- **Upwork:** https://www.upwork.com/freelancers/~01a8d62856ac1454fe
- **Freelancer:** https://www.freelancer.com/u/absaiautomation

---

Built by **Muhammad Abubakkar Siddiqui — ABS AI Automation**, Sargodha, Pakistan.
