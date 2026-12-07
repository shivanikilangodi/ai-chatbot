
"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
export default function Home() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      text: message.trim(),
    };

    const updatedMessages = [...messages, userMessage];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      const aiMessage = {
        id: Date.now() + 1,
        role: "assistant",
        text: data.reply,
      };

      setMessages((prev) => [...prev, aiMessage]);

    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 2,
          role: "assistant",
          text: "Sorry! " + error.message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setMessage("");
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex">

      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 p-5 hidden md:block">
        <h1 className="text-2xl font-bold mb-8">
          AI Chatbot
        </h1>

        <button
          onClick={handleNewChat}
          className="w-full border border-gray-600 rounded-lg p-3 hover:bg-gray-800"
        >
          + New Chat
        </button>
      </aside>

      {/* Main Area */}
      <main className="flex-1 flex flex-col p-5">

        {/* Welcome Screen */}
        {messages.length === 0 && (
          <div className="text-center my-auto">
            <h2 className="text-4xl font-bold mb-3">
              Hello! 👋
            </h2>

            <p className="text-gray-400">
              I'm your AI assistant. How can I help you today?
            </p>
          </div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto w-full max-w-2xl mx-auto py-5 space-y-4">

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-xl max-w-[85%] w-fit whitespace-pre-wrap ${
                msg.role === "user"
                  ? "bg-blue-600 ml-auto"
                  : "bg-gray-800 mr-auto"
              }`}
            >
              <ReactMarkdown>
              {msg.text}
              </ReactMarkdown>

            </div>
          ))}

          {loading && (
            <p className="text-gray-400 text-sm">
              AI is thinking...
            </p>
          )}

        </div>

        {/* Message Input */}
        <form
          onSubmit={handleSend}
          className="w-full max-w-2xl mx-auto flex gap-3 bg-gray-800 p-3 rounded-2xl"
        >

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Ask me anything..."
            disabled={loading}
            className="flex-1 bg-transparent outline-none px-3 text-white disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-5 py-3 rounded-xl"
          >
            {loading ? "Wait..." : "Send"}
          </button>

        </form>

      </main>
    </div>
  );
}
