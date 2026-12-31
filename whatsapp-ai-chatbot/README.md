# WhatsApp AI Chatbot

An n8n workflow that connects the official Meta WhatsApp Cloud API with an AI model, so customers get instant, helpful replies on WhatsApp — in Roman Urdu or English, matching how they write.

Built and tested as a demo for a local ice cream shop in Sargodha, Pakistan. The shop details in the AI prompt can be changed for any business.

## What it does

1. Meta sends incoming WhatsApp messages to the n8n webhook.
2. The workflow verifies the webhook with your verify token and reads the customer message.
3. An AI model (OpenRouter) writes a short, friendly reply using the business details in the prompt — timing, location, price range and order questions.
4. The reply is sent back to the customer on WhatsApp through the Meta Graph API.

## Features

- Official Meta WhatsApp Cloud API — no unofficial tools
- Replies in the customer's own language style (Roman Urdu / English)
- Honest answers: the AI does not invent prices, offers or delivery promises
- Order intent handling — asks for item, quantity and name for team confirmation

## Tools

n8n · Meta WhatsApp Cloud API · OpenRouter AI · Webhooks

## Setup

1. Import `workflow.json` into n8n (Workflows → Import from File).
2. Replace `YOUR_VERIFY_TOKEN` in the workflow with your own verify token, and use the same token in Meta's webhook settings.
3. Add your OpenRouter API key as an HTTP Header Auth credential on the **AI Reply** node.
4. Add your Meta access token as an HTTP Header Auth credential on the **Send Reply** node.
5. Edit the business details in the AI prompt, activate the workflow, and set the webhook URL in your Meta app.

---

**Author:** Muhammad Abubakkar Siddiqui — ABS AI Automation  
**Hire me on Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents

## Hire Me

- **Fiverr:** https://www.fiverr.com/abs80s/build-professional-n8n-workflow-automation-and-ai-agents
- **Upwork:** https://www.upwork.com/freelancers/~01a8d62856ac1454fe
- **Freelancer:** https://www.freelancer.com/u/absaiautomation

---

Built by **Muhammad Abubakkar Siddiqui — ABS AI Automation**, Sargodha, Pakistan.
