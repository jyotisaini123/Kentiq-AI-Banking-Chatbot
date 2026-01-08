
import React from 'react';
import { Message, MessageSender } from '../types';

interface ChatBubbleProps {
  message: Message;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ message }) => {
  const isBot = message.sender === MessageSender.BOT;

  return (
    <div className={`flex w-full mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div
        className={`max-w-[80%] rounded-2xl p-4 shadow-sm border ${
          isBot
            ? 'bg-white border-slate-200 text-slate-800 rounded-bl-none'
            : 'bg-blue-600 border-blue-500 text-white rounded-br-none'
        }`}
      >
        {message.imageUrl && (
          <img
            src={message.imageUrl}
            alt="Uploaded"
            className="w-full max-w-xs rounded-lg mb-2 cursor-pointer hover:opacity-90 transition-opacity"
            onClick={() => window.open(message.imageUrl, '_blank')}
          />
        )}
       <div
  className={`whitespace-pre-wrap leading-relaxed ${
    message.type === "welcome"
      ? "text-blue-700 text-base font-medium"
      : "text-slate-800 text-sm md:text-base"
  }`}
>
  {message.text}
</div>

        
        {message.type === 'transfer-card' && message.data && (
          <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col gap-1 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Recipient:</span>
              <span className="font-semibold">{message.data.recipientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Acc No:</span>
              <span className="font-semibold">{message.data.accountNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">IFSC:</span>
              <span className="font-semibold">{message.data.ifscCode}</span>
            </div>
            <div className="flex justify-between mt-1 pt-1 border-t">
              <span className="text-slate-500">Amount:</span>
              <span className="text-blue-600 font-bold">₹{message.data.amount}</span>
            </div>
          </div>
        )}

        <div className={`text-[10px] mt-1 ${isBot ? 'text-slate-400' : 'text-blue-200'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </div>
    </div>
  );
};

export default ChatBubble;
