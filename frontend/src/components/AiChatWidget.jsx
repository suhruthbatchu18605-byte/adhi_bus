import { useState, useEffect, useRef } from "react";
import { aiApi } from "../services/api";

function AiChatWidget({ currentSource = "Chennai", currentDestination = "Bangalore", travelDate = "2026-11-29" }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome-1",
      role: "assistant",
      text: "👋 Hello! I am your **ABHI BUS AI Assistant**.\nHow can I help you with your journey today? You can ask about bus routes, fares, boarding stops, ticket cancellation, or offers!",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    },
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [isOpen, messages]);

  const quickQuestions = [
    `Buses for ${currentSource} → ${currentDestination}?`,
    "How can I book a bus ticket?",
    "How can I cancel my booking?",
    "What are boarding & dropping points?",
    "How do I apply offer PRABHUDEVA?",
    "What payment methods are available?",
  ];

  const handleSendMessage = async (textToSend) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || loading) return;

    setError("");
    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      text: query,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage("");
    setLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== "welcome-1")
        .slice(-6)
        .map((m) => ({
          role: m.role === "user" ? "user" : "model",
          text: m.text,
        }));

      const payload = {
        message: query,
        context: {
          currentSource,
          currentDestination,
          travelDate,
        },
        history,
      };

      const res = await aiApi.chat(payload);

      if (res && res.reply) {
        const aiMsg = {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text: res.reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error("Unable to retrieve answer from AI service.");
      }
    } catch (err) {
      console.error("AI Chat error:", err);
      const fallbackMsg = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: "I am momentarily unable to reach the AI server. You can also contact our 24x7 customer support helpline at **1800-123-4567** or email **support@abhibus.com** for immediate assistance.",
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
      setError("AI service response was delayed.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="ai-widget-wrapper">
      {/* Floating Chat Bubble Button */}
      {!isOpen && (
        <button
          type="button"
          className="ai-chat-bubble-btn"
          onClick={() => setIsOpen(true)}
          title="Chat with ABHI BUS AI Assistant"
          aria-label="Open AI Assistant"
        >
          <span className="ai-bubble-icon">🤖</span>
          <span className="ai-bubble-label">AI Assistant</span>
          <span className="ai-bubble-pulse"></span>
        </button>
      )}

      {/* Modern Chat Window */}
      {isOpen && (
        <div className="ai-chat-window-card">
          {/* Header */}
          <div className="ai-chat-header">
            <div className="ai-header-left">
              <div className="ai-avatar-circle">
                <span>🤖</span>
                <span className="ai-status-dot" title="Online"></span>
              </div>
              <div className="ai-header-text">
                <h4>ABHI BUS AI Assistant</h4>
                <span className="ai-status-sub">
                  Online • Route: {currentSource} → {currentDestination}
                </span>
              </div>
            </div>
            <div className="ai-header-actions">
              <button
                type="button"
                className="ai-btn-action"
                onClick={() => setIsOpen(false)}
                title="Minimize Chat"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Quick Questions Pills */}
          <div className="ai-quick-pills-bar">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                className="ai-quick-pill"
                onClick={() => handleSendMessage(q)}
                disabled={loading}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages Container */}
          <div className="ai-messages-scroll-area">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ai-message-row ${msg.role === "user" ? "user-row" : "assistant-row"}`}
              >
                {msg.role === "assistant" && (
                  <div className="ai-msg-avatar">🤖</div>
                )}
                <div className={`ai-message-bubble ${msg.role === "user" ? "user-bubble" : "assistant-bubble"}`}>
                  <div className="ai-msg-content" style={{ whiteSpace: "pre-line" }}>
                    {msg.text}
                  </div>
                  <span className="ai-msg-timestamp">{msg.time}</span>
                </div>
              </div>
            ))}

            {loading && (
              <div className="ai-message-row assistant-row">
                <div className="ai-msg-avatar">🤖</div>
                <div className="ai-message-bubble assistant-bubble typing-bubble">
                  <div className="ai-typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <span className="typing-label">Consulting live database...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="ai-input-footer">
            {error && <div className="ai-input-error">{error}</div>}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="ai-input-form"
            >
              <input
                ref={inputRef}
                type="text"
                placeholder="Ask about buses, tickets, refunds, boarding points..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
              <button
                type="submit"
                className="ai-btn-send"
                disabled={!inputMessage.trim() || loading}
                title="Send Message"
              >
                {loading ? "..." : "➔"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AiChatWidget;
