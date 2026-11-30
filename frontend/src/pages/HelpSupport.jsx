import { useState } from "react";
import AbhiBusBottomNav from "../components/AbhiBusBottomNav";

function HelpSupport() {
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! Welcome to AbhiBus 24x7 Customer Support. How can we help you today?",
    },
  ]);
  const [inputVal, setInputVal] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    const userText = inputVal.trim();
    setMessages((prev) => [...prev, { sender: "user", text: userText }]);
    setInputVal("");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `Thank you for reaching out regarding "${userText}". Our support executive is actively tracking your booking and refund status.`,
        },
      ]);
    }, 700);
  };

  return (
    <div className="tab-page-container">
      <header className="simple-page-header">
        <h2>💬 24x7 Customer Support</h2>
      </header>

      <main className="tab-page-body chat-body">
        <div className="support-contact-strip">
          <div className="support-item">
            <span>📞 Toll Free:</span>
            <strong>080-68199999</strong>
          </div>
          <div className="support-item">
            <span>✉️ Email:</span>
            <strong>support@abhibus.com</strong>
          </div>
        </div>

        <div className="chat-messages-container">
          {messages.map((m, idx) => (
            <div key={idx} className={`chat-bubble-row ${m.sender}`}>
              <div className="chat-bubble">
                <p>{m.text}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSend} className="chat-input-bar">
          <input
            type="text"
            placeholder="Type your question here..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <button type="submit" className="btn-send-chat">
            Send
          </button>
        </form>
      </main>

      <AbhiBusBottomNav />
    </div>
  );
}

export default HelpSupport;
