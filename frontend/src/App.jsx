import React, { useState, useEffect, useRef } from 'react'; // React hooks
import axios from 'axios'; // HTTP client for API requests
import { Send, HeartPulse, Smartphone } from 'lucide-react'; // Icons
import './index.css'; // Styles for the chat app

const API_BASE = 'http://localhost:5000/api'; // Backend API base URL

function App() {
    // Chat messages state: initial bot welcome message
    const [messages, setMessages] = useState([
        { text: "Hello! I am Mahama Healthcare Assistant. How can I help you today?", isBot: true }
    ]);

    const [input, setInput] = useState(''); // Input field state
    const [loading, setLoading] = useState(false); // Loading state for AI response
    const messagesEndRef = useRef(null); // Ref to scroll to the bottom of chat

    // Function to scroll chat to the latest message
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    // Scroll down whenever messages change
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Handle sending a message
    const handleSend = async (e) => {
        e.preventDefault(); // Prevent page reload
        if (!input.trim() || loading) return; // Ignore empty input or if already loading

        const userMessage = input;
        setInput(''); // Clear input field
        setMessages(prev => [...prev, { text: userMessage, isBot: false }]); // Add user message to chat
        setLoading(true); // Show "Typing..." indicator

        try {
            // Send message to backend AI chat endpoint
            const response = await axios.post(`${API_BASE}/chat`, 
                { message: userMessage });
            
            // Add AI response to chat
            setMessages(prev => [...prev, 
                { text: response.data.reply, isBot: true }]);
        } catch (error) {
            // Show error message if backend fails
            setMessages(prev => [...prev, { text: "Sorry, I'm having trouble connecting. Please check the backend.", isBot: true }]);
        } finally {
            setLoading(false); // Remove loading indicator
        }
    };

    // Send SMS notification via backend
    const sendSmsNotification = async () => {
        const number = prompt("Enter phone number (e.g., +250...)"); // Ask user for phone number
        if (!number) return; // Exit if no number entered

        try {
            // Call backend endpoint to send SMS
            await axios.post(`${API_BASE}/send-sms`, {
                number,
                message: "This is a notification from Mahama Healthcare. Your query has been logged."
            });
            alert("SMS sent successfully!");
        } catch (error) {
            alert("Failed to send SMS. Check your Pindo token and number.");
        }
    };

    return (
        <div className="chat-container">
            {/* Header with app name and icon */}
            <header className="chat-header">
                <HeartPulse color="#0d9488" size={32} />
                <h1>Mahama Healthcare</h1>
            </header>

            {/* Chat messages area */}
            <div className="messages-area">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`message ${msg.isBot ? 'bot-message' : 'user-message'}`}>
                        {msg.text}
                    </div>
                ))}
                {/* Show loading indicator when waiting for AI */}
                {loading && <div className="message bot-message">Typing...</div>}
                <div ref={messagesEndRef} /> {/* Reference for auto-scroll */}
            </div>

            {/* SMS notification section */}
            <div className="sms-section">
                <span>Need a summary via SMS?</span>
                <button onClick={sendSmsNotification}>
                    <Smartphone size={14} style={{ marginRight: 4 }} /> Send SMS
                </button>
            </div>

            {/* Input area */}
            <form className="chat-input-area" onSubmit={handleSend}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)} // Update input state
                    placeholder="Type your health concern..."
                    disabled={loading} // Disable input while AI is typing
                />
                <button type="submit" disabled={loading}>
                    <Send size={20} /> {/* Send icon */}
                </button>
            </form>
        </div>
    );
}

export default App; // Export App component