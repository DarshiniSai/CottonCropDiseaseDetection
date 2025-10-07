import React, { useState, useCallback } from 'react';
import { Upload, Camera, Bot, Leaf, AlertTriangle, CheckCircle, Info, MessageSquare } from 'lucide-react';
import ImageUpload from './components/ImageUpload';
import PredictionResult from './components/PredictionResult';
import ChatbotInterface from './components/ChatbotInterface';
import LoadingSpinner from './components/LoadingSpinner';
import { PredictionResult as PredictionType, ChatMessage } from './types';

function App() {
  const [prediction, setPrediction] = useState<PredictionType | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const handleImageUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    setPrediction(null);
    setShowChatbot(false);
    setChatMessages([]);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('http://localhost:3001/api/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Prediction failed');
      }

      const result = await response.json();
      setPrediction(result);

      // Show chatbot if disease is detected
      if (result.needsChatbot) {
        setShowChatbot(true);
        // Add initial chatbot message
        const initialMessage: ChatMessage = {
          id: Date.now().toString(),
          text: `I've detected ${result.diseaseInfo.name} in your cotton plant. I'm here to help you with treatment and prevention strategies. What would you like to know?`,
          isBot: true,
          timestamp: new Date()
        };
        setChatMessages([initialMessage]);
      }

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim()) return;

    // Add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      text: message,
      isBot: false,
      timestamp: new Date()
    };
    setChatMessages(prev => [...prev, userMessage]);

    try {
      const response = await fetch('http://localhost:3001/api/chatbot', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          diseaseContext: prediction?.diseaseInfo
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get chatbot response');
      }

      const result = await response.json();

      // Add bot response
      const botMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: result.response,
        isBot: true,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, botMessage]);

    } catch (err) {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        text: 'I apologize, but I\'m having trouble responding right now. Please try again.',
        isBot: true,
        timestamp: new Date()
      };
      setChatMessages(prev => [...prev, errorMessage]);
    }
  }, [prediction]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Leaf className="h-8 w-8 text-green-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Cotton Disease Detective</h1>
                <p className="text-sm text-gray-600">AI-powered cotton crop health analysis</p>
              </div>
            </div>
            <div className="hidden sm:flex items-center space-x-4 text-sm text-gray-500">
              <div className="flex items-center space-x-1">
                <Camera className="h-4 w-4" />
                <span>Upload Image</span>
              </div>
              <div className="w-1 h-1 bg-gray-300 rounded-full"></div>
              <div className="flex items-center space-x-1">
                <Bot className="h-4 w-4" />
                <span>Get AI Advice</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Upload className="h-5 w-5 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">Upload Cotton Image</h2>
              </div>
              
              <ImageUpload 
                onImageUpload={handleImageUpload}
                isLoading={isLoading}
              />

              {/* Instructions */}
              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start space-x-2">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Tips for best results:</p>
                    <ul className="space-y-1 text-blue-700">
                      <li>• Use clear, well-lit photos</li>
                      <li>• Focus on individual leaves</li>
                      <li>• Avoid blurry or dark images</li>
                      <li>• Include visible symptoms</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-2">
            <div className="space-y-6">
              {/* Loading State */}
              {isLoading && (
                <div className="bg-white rounded-xl shadow-sm border p-8">
                  <LoadingSpinner message="Analyzing your cotton plant..." />
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-white rounded-xl shadow-sm border p-6">
                  <div className="flex items-center space-x-2 text-red-600 mb-2">
                    <AlertTriangle className="h-5 w-5" />
                    <h3 className="font-semibold">Analysis Failed</h3>
                  </div>
                  <p className="text-red-700 mb-4">{error}</p>
                  <p className="text-sm text-gray-600">
                    Please try uploading a different image or check your internet connection.
                  </p>
                </div>
              )}

              {/* Prediction Results */}
              {prediction && (
                <PredictionResult prediction={prediction} />
              )}

              {/* Chatbot Interface */}
              {showChatbot && (
                <div className="bg-white rounded-xl shadow-sm border">
                  <div className="p-4 border-b bg-gradient-to-r from-green-50 to-blue-50 rounded-t-xl">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="h-5 w-5 text-green-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        Agricultural Assistant
                      </h3>
                      <div className="flex-1"></div>
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full font-medium">
                        AI Expert
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Get personalized treatment and prevention advice
                    </p>
                  </div>
                  <ChatbotInterface
                    messages={chatMessages}
                    onSendMessage={handleSendMessage}
                  />
                </div>
              )}

              {/* Welcome Message */}
              {!isLoading && !error && !prediction && (
                <div className="bg-white rounded-xl shadow-sm border p-8 text-center">
                  <div className="p-3 bg-green-100 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                    <Leaf className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Welcome to Cotton Disease Detective
                  </h3>
                  <p className="text-gray-600 mb-6 max-w-md mx-auto">
                    Upload a photo of your cotton plant to get instant AI-powered disease analysis 
                    and expert treatment recommendations.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto">
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <Upload className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-600">Upload Image</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <CheckCircle className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-600">Get Analysis</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 rounded-lg">
                      <Bot className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                      <p className="text-xs text-gray-600">Receive Advice</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-500">
            <p>Cotton Disease Detective - Powered by AI for sustainable agriculture</p>
            <p className="mt-1">Helping farmers make informed decisions about crop health</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;