export const BANK_NAME = "Kentiq AI Bot from DGSL Bank";
export const INITIAL_BALANCE = 25000;




export const CHEQUE_VALIDATION_PROMPT = `
You are a banking cheque verification system.

Analyze the image carefully.

Step 1:
Determine if the image is a BANK CHEQUE.
If it is not a cheque, respond with:
{
  "is_cheque": false,
  "reason": "Not a bank cheque"
}

Step 2:
If it IS a cheque, extract these fields if clearly visible:
- bank_name
- cheque_number
- account_number
- ifsc_code
- payee_name
- amount
- date
- signature_present

Step 3:
A cheque is VALID only if ALL of the following are present:
- cheque_number
- account_number
- ifsc_code
- amount
- signature_present = true

Respond ONLY in JSON exactly like this:

{
  "is_cheque": boolean,
  "confidence": number,
  "reason": string,
  "data": {
    "bank_name": string | null,
    "cheque_number": string | null,
    "account_number": string | null,
    "ifsc_code": string | null,
    "payee_name": string | null,
    "amount": string | null,
    "date": string | null,
    "signature_present": boolean | null
  }
}
`;



export const INTENT_PROMPT = `
Classify the user's intent into ONE of the following:
- CHECK_BALANCE
- START_TRANSFER
- CHEQUE_VALIDATION
- GREETING
- UNKNOWN

Return ONLY the intent name.
`;
