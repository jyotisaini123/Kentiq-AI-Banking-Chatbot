import React, { useState, useEffect, useRef } from "react";
import {
  Message,
  MessageSender,
  BotState,
  TransferDetails
} from "./types";
import { BANK_NAME, INITIAL_BALANCE } from "./constants";
import * as gemini from "./services/geminiService";
import ChatBubble from "./components/ChatBubble";

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [botState, setBotState] = useState<BotState>(BotState.IDLE);

  const [balance, setBalance] = useState<number>(INITIAL_BALANCE);

  const [transferDetails, setTransferDetails] = useState<TransferDetails>({
    recipientName: "",
    accountNumber: "",
    ifscCode: "",
    amount: ""
  });

  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  
  useEffect(() => {
    setMessages([
      {
        id: "welcome",
        sender: MessageSender.BOT,
        text: `Welcome to ${BANK_NAME} Assistant 👋

How can I help you?
💰 Balance inquiry
💸 Money transfer
📝 Cheque validation`,
        timestamp: new Date()
      }
    ]);
  }, []);

  const addMessage = (
    text: string,
    sender: MessageSender,
    type?: Message["type"],
    data?: any,
    imageUrl?: string
  ) => {
    setMessages(prev => [
      ...prev,
      {
        id: Date.now().toString(),
        sender,
        text,
        timestamp: new Date(),
        type,
        data,
        imageUrl
      }
    ]);
  };


  const handleSend = async () => {
    if (!inputValue.trim()) return;

    const text = inputValue.trim();
    addMessage(text, MessageSender.USER);
    setInputValue("");
    setIsTyping(true);

    
    if (botState !== BotState.IDLE) {
      handleTransferWorkflow(text);
      return;
    }

    const intent = await gemini.detectIntent(text);

    switch (intent) {
      case "CHECK_BALANCE":
        addMessage(
          `Your current account balance is ₹${balance.toLocaleString("en-IN")}`,
          MessageSender.BOT
        );
        break;

      case "START_TRANSFER":
        addMessage(
          "Sure 👍 Who is the recipient?",
          MessageSender.BOT
        );
        setBotState(BotState.COLLECTING_RECIPIENT);
        break;

      case "CHEQUE_VALIDATION":
        addMessage(
          "Please upload the cheque image using the upload button.",
          MessageSender.BOT
        );
        break;

      case "GREETING":
        addMessage(
          "Hello! How can I assist you today?",
          MessageSender.BOT
        );
        break;

      default:
        addMessage(
          "Sorry, I didn’t understand that. You can ask for balance, money transfer, or cheque validation.",
          MessageSender.BOT
        );
    }

    setIsTyping(false);
  };


  const handleTransferWorkflow = (text: string) => {
  let nextMessage = "";
  let nextState = botState;

  switch (botState) {

  
    case BotState.COLLECTING_RECIPIENT:
      if (text.length < 2) {
        nextMessage = "Please enter a valid recipient name.";
        break;
      }
      setTransferDetails(prev => ({ ...prev, recipientName: text }));
      nextMessage = "Please enter recipient account number.";
      nextState = BotState.COLLECTING_ACCOUNT;
      break;

   
    case BotState.COLLECTING_ACCOUNT:
      if (!/^\d{9,18}$/.test(text)) {
        nextMessage = "Invalid account number. Try again.";
        break;
      }
      setTransferDetails(prev => ({ ...prev, accountNumber: text }));
      nextMessage = "Please enter IFSC code.";
      nextState = BotState.COLLECTING_IFSC;
      break;

   
    case BotState.COLLECTING_IFSC:
      if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(text.toUpperCase())) {
        nextMessage = "Invalid IFSC code. Try again.";
        break;
      }
      setTransferDetails(prev => ({
        ...prev,
        ifscCode: text.toUpperCase()
      }));
      nextMessage = "Enter transfer amount.";
      nextState = BotState.COLLECTING_AMOUNT;
      break;

   
    case BotState.COLLECTING_AMOUNT:
      const amt = Number(text);
      if (isNaN(amt) || amt <= 0 || amt > balance) {
        nextMessage = "Invalid amount. Please enter a valid amount.";
        break;
      }
      setTransferDetails(prev => ({ ...prev, amount: amt.toString() }));
      nextMessage = `Confirm transfer of ₹${amt} to ${transferDetails.recipientName}? (Yes/No)`;
      nextState = BotState.CONFIRMING_TRANSFER;
      break;

   
    case BotState.CONFIRMING_TRANSFER:
      if (text.toLowerCase().startsWith("y")) {
        const debitAmount = Number(transferDetails.amount);
        setBalance(prev => prev - debitAmount);

        nextMessage = `✅ Transfer Successful!

Recipient: ${transferDetails.recipientName}
Amount: ₹${debitAmount}
Transaction ID: TXN${Date.now()}
Remaining Balance: ₹${(balance - debitAmount).toLocaleString("en-IN")}`;
      } else {
        nextMessage = "❌ Transaction cancelled.";
      }

      nextState = BotState.IDLE;
      setTransferDetails({
        recipientName: "",
        accountNumber: "",
        ifscCode: "",
        amount: ""
      });
      break;
  }

  addMessage(nextMessage, MessageSender.BOT);
  setBotState(nextState);
  setIsTyping(false);
};

 const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  
  if (!file.type.startsWith("image/")) {
    addMessage(
      "❌ Please upload an image file.",
      MessageSender.BOT,
      "error"
    );
    return;
  }
  


  const reader = new FileReader();

  reader.onload = async () => {
    const base64 = reader.result as string;
    const base64Clean = base64.split(",")[1];

    addMessage(
  "Uploaded image:",
  MessageSender.USER,
  "info",           
  null,
  base64            
);
addMessage(
  "🕵️‍♂️ Verifying cheque… Please wait",
  MessageSender.BOT,
  "info"
);

const result = await gemini.validateChequeImage(base64Clean, file.name);

if (!result.is_cheque) {
  addMessage(
    `❌ Not a valid cheque.\nReason: ${result.reason}`,
    MessageSender.BOT,
    "error"
  );
  return;
}

if (!result.details_present) {
  addMessage(
    `❌ Cheque detected but mandatory fields are missing.
Please upload a clearer cheque image.`,
    MessageSender.BOT,
    "error"
  );
  return;
}


addMessage(
  `✅ Cheque verified successfully!

Amount: ₹${result.data.amount}
Account: ${result.data.account_number}
IFSC: ${result.data.ifsc_code}
Now I Can proceed with the cheque deposit`,
  MessageSender.BOT,
  "success"
);


  };

  reader.readAsDataURL(file);

  if (fileInputRef.current) fileInputRef.current.value = "";
};




  return (
    <div className="h-screen flex flex-col max-w-2xl mx-auto bg-white">
      <header className="bg-blue-600 text-white p-4 font-semibold">
        {BANK_NAME} Assistant
      </header>

      <main className="flex-1 overflow-y-auto p-4 bg-slate-50">
        {messages.map(m => (
          <ChatBubble key={m.id} message={m} />
        ))}
        <div ref={chatEndRef} />
      </main>

      <footer className="p-4 border-t flex gap-2">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileUpload}
          accept="image/*"
          hidden
        />

        <button
  onClick={() => fileInputRef.current?.click()}
  className="px-4 py-2 rounded-md 
             bg-slate-800 text-white 
             hover:bg-slate-700 
             transition-colors"
>
  Upload Cheque
</button>


        <input
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSend()}
          className="flex-1 border rounded px-3"
          placeholder="Type here..."
        />
      </footer>
    </div>
  );
};

export default App;
