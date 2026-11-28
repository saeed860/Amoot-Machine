# DeepSeek integration for Amoot Machine

This integration keeps the DeepSeek credential on the Node.js side. Never put it in browser JavaScript, GitHub Pages files, commits, chat messages, or product records.

## 1. Create an API key

Open https://platform.deepseek.com/ and create an API key in the API Keys area. A normal DeepSeek Chat login is not an API credential. Add billing/credits if the API console requires it.

## 2. Configure locally

From the existing Ubuntu project directory:

    cd /root/Amoot-Machine/api
    export DEEPSEEK_API_KEY='YOUR_KEY'
    export DEEPSEEK_MODEL='deepseek-flash'

Do not commit the key. For a persistent local setup, place it in the private api/.env file, which is ignored by Git.

## 3. Run the one-part pilot

    node scripts/deepseek-amoot-pilot.mjs --sku 195-0329 --name "LINES GP-ENGINE OIL" --model "C9 Marine Auxiliary / Gen Set"

The pilot searches technical data, current price offers, and product-image sources; fetches source pages; asks DeepSeek Flash to analyze text and up to three direct image candidates; and writes a JSON research report under research/deepseek/.

The pilot is deliberately read-only. It does not change Product rows, live prices, stock, or storefront images. Each price and image remains a candidate until independently checked and approved.

## 4. Verify the adapter without API billing

    node --test test/deepseek-client.test.js

The tests use a mocked fetch implementation and never contact DeepSeek.

## Current integration boundaries

- Chat Completions: https://api.deepseek.com/chat/completions
- Search: https://api.deepseek.com/v1/tools/search
- Fetch: https://api.deepseek.com/v1/tools/fetch
- Default model: deepseek-flash
- Search/Fetch are billed per successful request; model tokens and image tokens are billed separately according to the current DeepSeek pricing page.
- Search and Fetch return evidence URLs. The research output preserves those URLs and source metadata.
- A pilot result is research, not an automatic product import. A later batch runner should consume the confirmed 9,099-SKU source list, checkpoint after each SKU, and write to a review queue before any catalog update.
