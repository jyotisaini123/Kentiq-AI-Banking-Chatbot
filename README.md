
# Kentiq AI Banking Chatbot

A sophisticated, AI-powered banking chatbot built with React and the Gemini API.

## Features
- **Welcome Flow:** Automated friendly onboarding message.
- **Balance Inquiry:** Real-time balance check using AI intent detection.
- **Money Transfer Wizard:** Step-by-step state machine workflow to collect recipient details, account number, IFSC, and amount with confirmation.
- **Cheque Validation:** Multi-modal AI analysis (Gemini 3 Flash) to verify if an uploaded image is a valid bank cheque.
- **Responsive Design:** WhatsApp-style UI built with Tailwind CSS.

## Key Logic
- **Intent Detection:** Uses `gemini-3-flash-preview` to classify user text into categories (Balance, Transfer, etc.).
- **State Machine:** A dedicated `botState` hook manages multi-turn conversations for complex tasks like transfers.
- **Validation:** Includes regex-based validation for account numbers and IFSC codes.

## How to Run
1. Ensure your Gemini API Key is configured in the environment (`process.env.API_KEY`).
2. Install dependencies (Node 18+ recommended).
3. Start the development server.

## Sample Test Cases
| Category | User Input | Expected Behavior |
|----------|------------|-------------------|
| Greeting | "Hi" | Bot responds with a warm greeting. |
| Balance | "What is my balance?" | Bot shows ₹25,450.75. |
| Transfer | "Send money" | Bot initiates the transfer wizard starting with Recipient Name. |
| Validation | "ABCD" (for IFSC) | Bot rejects the invalid format and asks again. |
| Cheque | Upload non-cheque image | Bot uses Vision API to reject with "❌ Uploaded image is not a valid cheque." |

## Example Conversations
- **User:** "Transfer funds"
- **Bot:** "Sure, let's start a money transfer. Who is the recipient?"
- **User:** "John Doe"
- **Bot:** "Got it. Please enter the Recipient's Account Number."
- **User:** "1234567890"
- **Bot:** "Thank you. Now, please provide the bank's IFSC code."
- **User:** "HDFC0001234"
- **Bot:** "How much would you like to transfer?"
- **User:** "500"
- **Bot:** [Shows Summary Card] "Do you want to proceed? (Yes/No)"
- **User:** "Yes"
- **Bot:** "✅ ₹500 successfully transferred..."
