export enum MessageSender {
  USER = "USER",
  BOT = "BOT"
}

export enum BotState {
  IDLE,
  COLLECTING_RECIPIENT,
  COLLECTING_ACCOUNT,
  COLLECTING_IFSC,
  COLLECTING_AMOUNT,
  CONFIRMING_TRANSFER
}

export interface TransferDetails {
  recipientName: string;
  accountNumber: string;
  ifscCode: string;
  amount: string;
}

export interface Message {
  id: string;
  sender: MessageSender;
  text: string;
  timestamp: Date;
  type?: "success" | "error" | "info" | "transfer-card";
  data?: any;
  imageUrl?: string;
}
export interface ChequeData {
  bank_name?: string | null;
  cheque_number?: string | null;
  account_number?: string | null;
  ifsc_code?: string | null;
  payee_name?: string | null;
  amount?: string | null;
  date?: string | null;
  signature_present?: boolean | null;
}

export interface ValidationResponse {
  is_cheque: boolean;
  confidence: number;
  reason?: string;
  data?: ChequeData; // ✅ THIS IS THE FIX
}



