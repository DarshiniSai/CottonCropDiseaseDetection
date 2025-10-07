
# CottonCropDiseaseDetection
# Cotton Disease Detection Application

A complete end-to-end application for detecting cotton crop diseases using a locally trained AI model, with an integrated chatbot for treatment and prevention advice.

## 🌟 Features

- **Local AI Model**: Uses your trained TensorFlow model for accurate cotton disease detection
- **8 Disease Classes**: Detects Aphids, Army worm, Bacterial blight, Cotton Boll Rot, Green Cotton Boll, Healthy, Powdery mildew, and Target spot
- **Expert Chatbot**: Get personalized treatment and prevention advice
- **Modern Web Interface**: Clean, responsive design optimized for farmers and agricultural professionals
- **Real-time Analysis**: Fast prediction using your local model with Hugging Face fallback
- **Mobile-Friendly**: Works seamlessly on desktop, tablet, and mobile devices

## 🚀 Quick Start

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager
- Python 3.8+ with pip
- Your trained model file: `Cotton_plant_disease_v1_98_22.h5`
- Hugging Face API account (for chatbot and fallback)

### Installation

1. **Clone or download the project**
   ```bash
   git clone <your-repo-url>
   cd cotton-disease-detection
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   This will install frontend, backend, and Python model service dependencies.

3. **Add your trained model**
   - Copy your `Cotton_plant_disease_v1_98_22.h5` file to the `model_service/` directory
   - This is the model file generated from your Jupyter notebook

4. **Configure environment variables**
   - The configuration is already set up in `server/.env`
   - Local model service runs on port 8000 by default
   - Hugging Face API key is configured for chatbot functionality

5. **Start the complete application**
   ```bash
   npm run dev-with-model
   ```
   This will start:
   - Model service (Python FastAPI on port 8000)
   - Backend API (Express on port 3001) 
   - Frontend (Vite on port 5173)

6. **Open your browser**
   Navigate to `http://localhost:5173` to use the application.

### Alternative: Start services individually

If you prefer to start services separately:

```bash
# Terminal 1: Start model service
cd model_service
python start.py

# Terminal 2: Start backend
cd server
npm run dev

# Terminal 3: Start frontend
npm run client
```

## 📱 How to Use

1. **Upload Image**: Drag and drop or click to upload a cotton leaf/plant image
2. **Get Analysis**: The AI will analyze the image and provide disease classification
3. **Receive Advice**: If a disease is detected, the chatbot will automatically provide treatment suggestions
4. **Ask Questions**: Use the chatbot to get specific advice about prevention, treatment, and farming practices

## 🏗️ Project Structure

```
cotton-disease-detection/
├── src/                          # Frontend React application
│   ├── components/              # Reusable UI components
│   │   ├── ImageUpload.tsx     # Image upload interface
│   │   ├── PredictionResult.tsx # Disease analysis display
│   │   ├── ChatbotInterface.tsx # AI chatbot interface
│   │   └── LoadingSpinner.tsx  # Loading animations
│   ├── types/                  # TypeScript type definitions
│   └── App.tsx                 # Main application component
├── model_service/              # Python FastAPI model service
│   ├── app.py                 # FastAPI application
│   ├── start.py               # Service startup script
│   ├── requirements.txt       # Python dependencies
│   └── Cotton_plant_disease_v1_98_22.h5  # Your trained model
├── server/                     # Backend API server
│   ├── index.js               # Express server with API endpoints
│   ├── package.json           # Backend dependencies
│   └── .env                   # Environment variables
├── package.json               # Frontend dependencies and scripts
└── README.md                  # This documentation
```

## 🔧 API Endpoints

### Disease Prediction
- **POST** `/api/predict` (Express backend)
- Accepts: `multipart/form-data` with image file
- Routes to local model service or Hugging Face fallback
- Returns: Disease classification with confidence scores

### Local Model Service
- **POST** `http://localhost:8000/predict` (FastAPI service)
- Accepts: `multipart/form-data` with image file  
- Returns: Direct prediction from your trained model

### Chatbot
- **POST** `/api/chatbot`
- Accepts: JSON with message and optional disease context
- Returns: AI-generated advice and recommendations

### Health Check
- **GET** `/api/health` (Express backend)
- Returns: Server status and configuration
- **GET** `http://localhost:8000/` (Model service)
- Returns: Model service status and available classes

## 🎯 Detected Cotton Diseases

Your trained model can detect and classify these 8 cotton conditions:

1. **Aphids** - Insect infestation causing leaf damage
2. **Army worm** - Caterpillar damage to leaves and bolls
3. **Bacterial blight** - Bacterial infection with leaf spots
4. **Cotton Boll Rot** - Fungal/bacterial boll deterioration
5. **Green Cotton Boll** - Healthy developing cotton boll
6. **Healthy** - No disease symptoms detected
7. **Powdery mildew** - Fungal infection with white coating
8. **Target spot** - Fungal disease with circular lesions

## 🤖 AI Models Used

1. **Disease Detection**: Your custom CNN model trained on cotton disease dataset
   - Architecture: 6-layer CNN with data augmentation
   - Input size: 256x256x3 images
   - 8 output classes with softmax activation
   - Accuracy: ~98% on test data
2. **Chatbot**: Microsoft DialoGPT for conversational AI responses
3. **Fallback**: Hugging Face models for backup when local service is unavailable

## 📊 Configuration Options

### Environment Variables (server/.env)

```env
HUGGINGFACE_API_KEY=your_api_key_here
PORT=3001
NODE_ENV=development

# Local model configuration
USE_LOCAL_MODEL=true
LOCAL_MODEL_URL=http://localhost:8000

# Hugging Face fallback models
DISEASE_MODEL_URL=https://api-inference.huggingface.co/models/linkanjarad/mobilenet_v2_1.0_224-cotton-disease
CHATBOT_MODEL_URL=https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium
```

### Model Service Configuration

The model service automatically loads your trained model file. Configuration options:

- **Model file**: Place `Cotton_plant_disease_v1_98_22.h5` in `model_service/` directory
- **Port**: Default 8000, configurable via `PORT` environment variable
- **Fallback**: Automatically falls back to Hugging Face if local model fails

## 🌐 Deployment Options

### Local Deployment (Current Setup)
- Already configured for local development
- Run `npm run dev-with-model` to start all services
- Requires Python environment for model service

### Cloud Deployment Options

#### 1. **Hugging Face Spaces** (Recommended)
```bash
# Upload your model to Hugging Face Model Hub
# Deploy the FastAPI service as a Hugging Face Space
# Update frontend to use the hosted model endpoint
```

#### 2. **Netlify + Heroku**
- **Frontend (Netlify)**: Deploy the React app
- **Backend (Heroku)**: Deploy the Express server
- Update API endpoints in the frontend to use your Heroku backend URL

#### 3. **Vercel + Railway**
- **Frontend (Vercel)**: `npx vercel`
- **Backend (Railway)**: Connect your GitHub repo to Railway

#### 4. **Docker Deployment**
```dockerfile
# Create Dockerfile for full-stack deployment
# Use Node.js base image
# Install dependencies and build the application
# Expose necessary ports
```

### Production Configuration

For production deployment:

1. **Environment Variables**: Set up proper environment variables for your deployment platform
2. **Model Hosting**: Deploy the FastAPI model service to a cloud provider
3. **API URLs**: Update backend to use production model service URL
3. **Security**: Add proper CORS configuration and request validation
4. **Performance**: Consider model optimization for faster inference
5. **Monitoring**: Add logging and error monitoring services

## 🛠️ Development

### Adding New Features

1. **New Disease Classes**: Retrain your model and update `CLASS_NAMES` in `model_service/app.py`
2. **Disease Information**: Update `DISEASE_INFO` dictionary in `model_service/app.py`
2. **UI Components**: Add new React components in `src/components/`
3. **API Endpoints**: Extend the FastAPI service or Express server with new routes

### Testing Images

For best results, use images that are:
- **Clear and well-lit**: Good lighting helps the AI analyze symptoms
- **Focused on cotton plants**: Images of leaves, bolls, or whole plants
- **High resolution**: At least 256x256 pixels (higher is better)
- **Common formats**: JPG, PNG, WebP are supported

## 🐛 Troubleshooting

### Common Issues

1. **"Local model service is not running" error**
   - Make sure you started the model service: `cd model_service && python start.py`
   - Check that port 8000 is not blocked by firewall
   - Verify your model file is in the `model_service/` directory

2. **"Model file not found" error**
   - Copy your `Cotton_plant_disease_v1_98_22.h5` file to `model_service/` directory
   - Make sure the filename matches exactly
   - Check file permissions
3. **CORS errors**
   - Ensure backend is running on port 3001
   - Ensure model service is running on port 8000
   - Check that frontend is accessing the correct backend URL

4. **Image upload fails**
   - Check file size (must be under 10MB)
   - Ensure file is a valid image format
   - Try different image formats (JPG, PNG)

5. **Python/TensorFlow errors**
   - Install required Python packages: `pip install -r model_service/requirements.txt`
   - Check Python version (3.8+ required)
   - Verify TensorFlow installation

6. **Chatbot not responding**
   - Check Hugging Face API key is valid
   - Verify internet connection for API calls

### Getting Help

1. Check the browser console for detailed error messages
2. Look at the Express server console for backend errors
3. Check the model service console for Python/TensorFlow errors
3. Verify all dependencies are installed correctly
4. Ensure your model file is in the correct location
5. Verify all services are running on their respective ports

## 📄 License

This project is intended for educational and agricultural use. Please ensure you have proper licensing for any models or APIs you use in production.

## 🤝 Contributing

1. Fork the repository
2. Set up the development environment with your model
3. Create a feature branch
4. Make your changes
5. Test with your local model
6. Submit a pull request

## 📞 Support

For technical support or questions about cotton disease management, please:
1. Check the troubleshooting section above
2. Verify your model file and Python environment
3. Review the API documentation
4. Consult agricultural extension services for farming advice

---

**Built with ❤️ for sustainable agriculture and cotton farming communities using your custom AI model.**
>>>>>>> f184951 (Initial Commit)
