import { API_BASE_URL } from '@/config/api';
import React, { useState, useRef, useEffect } from 'react';
import { Leaf, Mic, Send, MessageCircle, Zap, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const KrishiChat = () => {
    const navigate = useNavigate();
    const [messages, setMessages] = useState([
        {
            sender: 'bot',
            text: 'Namaste! I\'m your Krishi AI Assistant. Ask me about crop prices, weather, equipment rentals, or farming advice. How can I help you today?',
            timestamp: new Date()
        }
    ]);
    const [inputText, setInputText] = useState("");
    const [isListening, setIsListening] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [soundEnabled, setSoundEnabled] = useState(true);

    // Auto-scroll to bottom of chat
    const chatEndRef = useRef(null);
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Quick suggestions
    const quickSuggestions = [
        { text: 'Wheat prices today', icon: '📊' },
        { text: 'Weather forecast', icon: '🌤️' },
        { text: 'Equipment rental', icon: '🚜' },
        { text: 'Farming tips', icon: '💡' }
    ];

    const handleSend = async (text) => {
        if (!text.trim()) return;

        const userMsg = { sender: 'user', text: text, timestamp: new Date() };
        setMessages(prev => [...prev, userMsg]);
        setInputText("");
        setIsLoading(true);

        try {
            const response = await fetch(`${API_BASE_URL}/api/v1/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text }),
            });

            const data = await response.json();
            const botMsg = { sender: 'bot', text: data.reply, timestamp: new Date() };
            setMessages(prev => [...prev, botMsg]);

            if (soundEnabled) {
                speakOutLoud(data.reply);
            }

        } catch (error) {
            console.error(error);
            const errorMsg = {
                sender: 'bot',
                text: "Sorry, I'm having trouble connecting. Please check your connection and try again.",
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Voice feature not supported on this browser. Please use Chrome or Edge.");
            return;
        }

        const recognition = new window.webkitSpeechRecognition();
        recognition.lang = 'en-IN';
        recognition.start();
        setIsListening(true);

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            setIsListening(false);
            handleSend(transcript);
        };

        recognition.onerror = () => {
            setIsListening(false);
            console.error('Speech recognition error');
        };
        recognition.onend = () => setIsListening(false);
    };

    const speakOutLoud = (text) => {
        if (!soundEnabled) return;

        window.speechSynthesis.cancel();
        setIsSpeaking(true);

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    return (
        <div className="mcp-page">
            {/* Sidebar Navigation */}
            <div className="mcp-sidebar">
                <div className="mcp-logo" onClick={() => navigate('/store-dashboard')}>
                    <Leaf size={24} />
                    <span>Krishi Sathi</span>
                </div>
                <button className="mcp-back-btn" onClick={() => navigate('/store-dashboard')}>
                    <ArrowLeft size={20} />
                    Back to Dashboard
                </button>
            </div>

            {/* Main Chat Container */}
            <div className="mcp-container">
                {/* Header */}
                <div className="mcp-header">
                    <div className="mcp-header-content">
                        <h1>Krishi AI Assistant</h1>
                        <p>Your 24/7 farming expert</p>
                    </div>
                    <button
                        className="mcp-sound-btn"
                        onClick={() => setSoundEnabled(!soundEnabled)}
                        title={soundEnabled ? "Sound on" : "Sound off"}
                    >
                        {soundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
                    </button>
                </div>

                {/* Chat Area */}
                <div className="mcp-chat-area">
                    {/* Quick Suggestions - Show only if no messages */}
                    {messages.length === 1 && (
                        <div className="mcp-suggestions">
                            <p className="mcp-suggestions-title">Quick Suggestions</p>
                            <div className="mcp-suggestions-grid">
                                {quickSuggestions.map((suggestion, idx) => (
                                    <button
                                        key={idx}
                                        className="mcp-suggestion-btn"
                                        onClick={() => handleSend(suggestion.text)}
                                    >
                                        <span className="mcp-suggestion-icon">{suggestion.icon}</span>
                                        <span>{suggestion.text}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Messages */}
                    <div className="mcp-messages">
                        {messages.map((msg, index) => (
                            <div
                                key={index}
                                className={`mcp-message mcp-message-${msg.sender}`}
                            >
                                {msg.sender === 'bot' && (
                                    <div className="mcp-bot-avatar">
                                        <Leaf size={16} />
                                    </div>
                                )}
                                <div className={`mcp-message-bubble mcp-bubble-${msg.sender}`}>
                                    <p>{msg.text}</p>
                                    {msg.sender === 'bot' && (
                                        <button
                                            className="mcp-speak-btn"
                                            onClick={() => speakOutLoud(msg.text)}
                                            title="Listen to message"
                                        >
                                            <Volume2 size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="mcp-message mcp-message-bot">
                                <div className="mcp-bot-avatar">
                                    <Leaf size={16} />
                                </div>
                                <div className="mcp-message-bubble mcp-bubble-bot mcp-loading">
                                    <div className="mcp-typing-indicator">
                                        <span></span>
                                        <span></span>
                                        <span></span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={chatEndRef} />
                    </div>
                </div>

                {/* Input Area */}
                <div className="mcp-input-area">
                    <div className="mcp-input-container">
                        <button
                            className={`mcp-voice-btn ${isListening ? 'mcp-listening' : ''}`}
                            onClick={startListening}
                            disabled={isLoading}
                            title="Click to speak"
                        >
                            <Mic size={20} />
                        </button>

                        <input
                            type="text"
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend(inputText)}
                            placeholder="Ask about prices, weather, equipment..."
                            className="mcp-input"
                            disabled={isLoading}
                        />

                        <button
                            className="mcp-send-btn"
                            onClick={() => handleSend(inputText)}
                            disabled={!inputText.trim() || isLoading}
                            title="Send message"
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    <p className="mcp-disclaimer">Powered by AI • Responses based on real-time data</p>
                </div>
            </div>
        </div>
    );
};

export default KrishiChat;
