// frontend/ui/script.js

class RobotInterface {
    constructor() {
        this.apiUrl = 'http://localhost:3000';
        this.sessionId = this.generateSessionId();
        this.isListening = false;
        this.firstMessage = true; // Flag to indicate if this is the first message
        this.recognition = null; // For speech recognition

        this.initializeElements();
        this.bindEvents();
        this.checkBackendHealth();
    }

    initializeElements() {
        this.textInput = document.getElementById('textInput');
        this.sendButton = document.getElementById('sendButton');
        this.listenButton = document.getElementById('listenButton');
        this.speakButton = document.getElementById('speakButton');
        this.chatHistory = document.getElementById('chatHistory');
        this.robotMouth = document.getElementById('robot-mouth');
        this.robotStatus = document.querySelector('.robot-status');
    }

    bindEvents() {
        this.sendButton.addEventListener('click', () => this.sendMessage());
        this.textInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        this.listenButton.addEventListener('click', () => this.toggleListen());
        this.speakButton.addEventListener('click', () => this.speakResponse());
    }

    generateSessionId() {
        // Generate a proper UUID format
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            var r = Math.random() * 16 | 0;
            var v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    async checkBackendHealth() {
        try {
            const response = await fetch(`${this.apiUrl}/health`);
            const health = await response.json();

            if (health.status === 'OK') {
                this.updateRobotStatus('System Ready', 'ready');
            } else {
                this.updateRobotStatus('System Unavailable', 'error');
            }
        } catch (error) {
            console.error('Health check failed:', error);
            this.updateRobotStatus('Backend Not Reachable', 'error');
        }
    }

    addMessageToChat(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const messageContent = document.createElement('div');
        messageContent.className = 'message-content';
        messageContent.textContent = message;

        const timestamp = document.createElement('div');
        timestamp.className = 'message-timestamp';
        timestamp.textContent = new Date().toLocaleTimeString();

        messageDiv.appendChild(messageContent);
        messageDiv.appendChild(timestamp);

        this.chatHistory.appendChild(messageDiv);

        // Scroll to bottom
        this.chatHistory.scrollTop = this.chatHistory.scrollHeight;
    }

    async sendMessage() {
        const text = this.textInput.value.trim();
        if (!text) return;

        this.updateRobotStatus('Processing...', 'processing');
        this.setRobotTalking(false);

        // Add user message to chat
        this.addMessageToChat(text, 'user');

        try {
            // If this is the first message, we need to create a session using /listen
            let response;
            if (this.firstMessage) {
                response = await fetch(`${this.apiUrl}/listen`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        input: text,
                        sessionId: this.sessionId
                    })
                });
                this.firstMessage = false; // Mark that we've sent the first message
            } else {
                response = await fetch(`${this.apiUrl}/respond`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        input: text,
                        sessionId: this.sessionId
                    })
                });
            }

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();

            // Update session ID if a new one was returned (for first message)
            if (data.sessionId && data.sessionId !== this.sessionId) {
                this.sessionId = data.sessionId;
            }

            // Add bot response to chat
            this.addMessageToChat(data.response, 'bot');

            this.textInput.value = '';

            this.updateRobotStatus('Response Received', 'active');
            this.setRobotTalking(true);

            // Simulate speaking for 2 seconds
            setTimeout(() => {
                this.setRobotTalking(false);
            }, 2000);

        } catch (error) {
            console.error('Error sending message:', error);
            this.addMessageToChat('Error: Could not get response from AI', 'bot');
            this.updateRobotStatus('Error Processing', 'error');
        }
    }

    async toggleListen() {
        if (this.isListening) {
            this.stopListening();
        } else {
            this.startListening();
        }
    }

    startListening() {
        this.isListening = true;
        this.listenButton.textContent = '⏹️ Stop Listening';
        this.listenButton.style.background = '#f44336';
        this.updateRobotStatus('Listening...', 'listening');

        // Simulate listening - in a real implementation, this would capture audio
        this.simulateListening();
    }

    stopListening() {
        this.isListening = false;
        this.listenButton.textContent = '🎤 Listen';
        this.listenButton.style.background = '#FF9800';

        // Stop speech recognition if it's active
        if (this.recognition) {
            this.recognition.stop();
        }

        this.updateRobotStatus('Ready', 'ready');
    }

    simulateListening() {
        // Use Web Speech API for actual voice recognition
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                console.log('Speech recognition started');
            };

            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                console.log('Recognized:', transcript);

                // Set the recognized text to the input field
                this.textInput.value = transcript;

                // Stop listening and send the message
                this.stopListening();
                this.sendMessage(); // Automatically send the recognized text
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopListening();
                this.addMessageToChat(`Speech recognition error: ${event.error}`, 'bot');
            };

            this.recognition.onend = () => {
                console.log('Speech recognition ended');
                if (this.isListening) {
                    // If we're still in listening mode, restart recognition
                    this.recognition.start();
                }
            };

            this.recognition.start();
        } else {
            // Fallback to simulated listening if Web Speech API is not supported
            console.warn('Web Speech API not supported in this browser');
            setTimeout(async () => {
                if (this.isListening) {
                    // Simulate getting a response from speech recognition
                    const simulatedText = "Hello, how can I help you today?";
                    this.textInput.value = simulatedText;

                    this.stopListening();
                    this.sendMessage(); // Automatically send the simulated text
                }
            }, 3000);
        }
    }

    async speakResponse() {
        // Get the last bot message from the chat
        const botMessages = this.chatHistory.querySelectorAll('.bot-message .message-content');
        if (botMessages.length === 0) {
            alert('No response to speak');
            return;
        }

        const responseText = botMessages[botMessages.length - 1].textContent;
        if (!responseText || responseText.includes('Error')) {
            alert('No response to speak or error occurred');
            return;
        }

        this.updateRobotStatus('Speaking...', 'speaking');
        this.setRobotTalking(true);

        try {
            // Try to use Web Speech API for voice synthesis first
            if ('speechSynthesis' in window) {
                // Cancel any ongoing speech
                window.speechSynthesis.cancel();

                const utterance = new SpeechSynthesisUtterance(responseText);

                utterance.onstart = () => {
                    console.log('Speech started');
                };

                utterance.onend = () => {
                    console.log('Speech ended');
                    this.setRobotTalking(false);
                    this.updateRobotStatus('Ready', 'ready');
                };

                utterance.onerror = (event) => {
                    console.error('Speech synthesis error:', event);
                    this.setRobotTalking(false);
                    this.updateRobotStatus('Ready', 'ready');
                };

                // Configure speech properties
                utterance.rate = 1.0;
                utterance.pitch = 1.0;
                utterance.volume = 1.0;

                // Try to use a more natural voice if available
                const voices = window.speechSynthesis.getVoices();
                const englishVoice = voices.find(voice =>
                    voice.lang.includes('en') ||
                    voice.name.toLowerCase().includes('english') ||
                    voice.name.toLowerCase().includes('us')
                );

                if (englishVoice) {
                    utterance.voice = englishVoice;
                }

                window.speechSynthesis.speak(utterance);
            } else {
                // Fallback to the API call if Web Speech API is not supported
                const response = await fetch(`${this.apiUrl}/speak`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        text: responseText,
                        sessionId: this.sessionId
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                // For now, we'll just simulate the speaking animation
                setTimeout(() => {
                    this.setRobotTalking(false);
                    this.updateRobotStatus('Ready', 'ready');
                }, 3000);
            }

        } catch (error) {
            console.error('Error speaking response:', error);
            this.setRobotTalking(false);
            this.updateRobotStatus('Ready', 'ready');
        }
    }

    updateRobotStatus(status, type) {
        this.robotStatus.textContent = status;

        // Remove all status classes
        this.robotStatus.classList.remove('ready', 'processing', 'active', 'error', 'listening', 'speaking');

        // Add the current status class
        this.robotStatus.classList.add(type);
    }

    setRobotTalking(isTalking) {
        if (isTalking) {
            this.robotMouth.classList.add('talking');
        } else {
            this.robotMouth.classList.remove('talking');
        }
    }
}

// Initialize the interface when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new RobotInterface();
});