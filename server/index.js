const express = require('express');
const cors = require('cors');
const multer = require('multer');
const sharp = require('sharp');
const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

// Configuration for local model service
const LOCAL_MODEL_URL = process.env.LOCAL_MODEL_URL || 'http://localhost:8000';
const USE_LOCAL_MODEL = process.env.USE_LOCAL_MODEL === 'true' || true; // Default to local model

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configure multer for image uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
  }
});

// Cotton disease information database
const diseaseInfo = {
  'diseased_cotton_leaf': {
    name: 'Diseased Cotton Leaf',
    severity: 'Medium to High',
    symptoms: [
      'Yellowing or browning of leaf edges',
      'Spots or lesions on leaf surface',
      'Wilting or curling of leaves',
      'Reduced plant vigor'
    ],
    causes: [
      'Fungal infections',
      'Bacterial diseases',
      'Environmental stress',
      'Poor soil conditions'
    ],
    treatment: [
      'Apply appropriate fungicide or bactericide',
      'Improve soil drainage and aeration',
      'Remove affected leaves and dispose properly',
      'Monitor watering schedules',
      'Apply balanced fertilizers'
    ],
    prevention: [
      'Use disease-resistant cotton varieties',
      'Maintain proper plant spacing for air circulation',
      'Regular field inspection and monitoring',
      'Crop rotation with non-host plants',
      'Proper irrigation management'
    ]
  },
  'diseased_cotton_plant': {
    name: 'Diseased Cotton Plant',
    severity: 'High',
    symptoms: [
      'Overall plant wilting',
      'Stunted growth',
      'Leaf discoloration throughout plant',
      'Reduced boll formation'
    ],
    causes: [
      'Systemic fungal infections',
      'Root rot diseases',
      'Viral infections',
      'Severe nutrient deficiency'
    ],
    treatment: [
      'Apply systemic fungicides',
      'Soil treatment with appropriate chemicals',
      'Improve soil nutrition',
      'Consider plant removal if severely affected'
    ],
    prevention: [
      'Seed treatment before planting',
      'Soil health management',
      'Proper field sanitation',
      'Use certified disease-free seeds'
    ]
  },
  'fresh_cotton_leaf': {
    name: 'Healthy Cotton Leaf',
    severity: 'None',
    symptoms: ['No disease symptoms detected'],
    causes: ['Plant appears healthy'],
    treatment: ['Continue current care practices'],
    prevention: [
      'Maintain current management practices',
      'Regular monitoring for early disease detection',
      'Proper nutrition and irrigation',
      'Good field hygiene'
    ]
  },
  'fresh_cotton_plant': {
    name: 'Healthy Cotton Plant',
    severity: 'None', 
    symptoms: ['No disease symptoms detected'],
    causes: ['Plant appears healthy'],
    treatment: ['Continue current care practices'],
    prevention: [
      'Maintain current management practices',
      'Regular field monitoring',
      'Optimal growing conditions',
      'Preventive treatments as needed'
    ]
  }
};

/**
 * Preprocess image for model inference
 * Resize to 224x224 and normalize
 */
async function preprocessImage(imageBuffer) {
  try {
    const processedBuffer = await sharp(imageBuffer)
      .resize(224, 224)
      .jpeg({ quality: 90 })
      .toBuffer();
    
    return processedBuffer;
  } catch (error) {
    throw new Error(`Image preprocessing failed: ${error.message}`);
  }
}

/**
 * Query local model service for disease prediction
 */
async function queryLocalModel(imageBuffer) {
  try {
    const formData = new FormData();
    formData.append('file', imageBuffer, {
      filename: 'image.jpg',
      contentType: 'image/jpeg'
    });
    
    const response = await axios.post(
      `${LOCAL_MODEL_URL}/predict`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
        timeout: 30000
      }
    );

    return response.data;
  } catch (error) {
    if (error.code === 'ECONNREFUSED') {
      throw new Error('Local model service is not running. Please start the model service first.');
    }
    if (error.response?.status === 500) {
      throw new Error('Model prediction failed. Please check the model service logs.');
    }
    throw new Error(`Local model query failed: ${error.message}`);
  }
}

/**
 * Query Hugging Face model for disease prediction (fallback)
 */
async function queryHuggingFaceModel(imageBuffer) {
  try {
    const processedImage = await preprocessImage(imageBuffer);
    
    const response = await axios.post(
      process.env.DISEASE_MODEL_URL,
      processedImage,
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/octet-stream',
        },
        timeout: 30000
      }
    );

    return response.data;
  } catch (error) {
    if (error.response?.status === 503) {
      throw new Error('Hugging Face model is currently loading. Please try again in a few minutes.');
    }
    throw new Error(`Hugging Face prediction failed: ${error.message}`);
  }
}

/**
 * Query Hugging Face chatbot model
 */
async function queryChatbot(message, context = '') {
  try {
    const prompt = context ? 
      `${context}\n\nUser question: ${message}\n\nProvide helpful advice for cotton farmers:` : 
      message;

    const response = await axios.post(
      process.env.CHATBOT_MODEL_URL,
      {
        inputs: prompt,
        parameters: {
          max_length: 200,
          temperature: 0.7,
          do_sample: true
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 20000
      }
    );

    return response.data;
  } catch (error) {
    if (error.response?.status === 503) {
      throw new Error('Chatbot model is currently loading. Please try again shortly.');
    }
    throw new Error(`Chatbot query failed: ${error.message}`);
  }
}

// API Routes

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Cotton Disease Detection API is running',
    timestamp: new Date().toISOString()
  });
});

/**
 * Disease prediction endpoint
 */
app.post('/api/predict', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ 
        error: 'No image file uploaded',
        message: 'Please upload an image file'
      });
    }

    console.log(`Processing image: ${req.file.originalname}, Size: ${req.file.size} bytes`);

    let result;
    
    if (USE_LOCAL_MODEL) {
      console.log('Using local model service for prediction...');
      try {
        // Try local model first
        result = await queryLocalModel(req.file.buffer);
        console.log(`Local model prediction successful: ${result.prediction.label} (${result.prediction.confidence}%)`);
        res.json(result);
        return;
      } catch (error) {
        console.error('Local model failed, falling back to Hugging Face:', error.message);
        // Fall back to Hugging Face if local model fails
      }
    }
    
    // Use Hugging Face model (either as primary choice or fallback)
    console.log('Using Hugging Face model for prediction...');
    const predictions = await queryHuggingFaceModel(req.file.buffer);
    
    // Process predictions to get the top result
    let topPrediction;
    if (Array.isArray(predictions) && predictions.length > 0) {
      topPrediction = predictions.reduce((prev, current) => 
        (prev.score > current.score) ? prev : current
      );
    } else {
      throw new Error('Invalid prediction format received from model');
    }

    // Get disease information
    const diseaseKey = topPrediction.label.toLowerCase().replace(/\s+/g, '_');
    const diseaseDetails = diseaseInfo[diseaseKey] || {
      name: topPrediction.label,
      severity: 'Unknown',
      symptoms: ['Analysis in progress'],
      causes: ['Under investigation'],
      treatment: ['Consult agricultural expert'],
      prevention: ['Follow standard cotton care practices']
    };

    const result = {
      prediction: {
        label: topPrediction.label,
        confidence: Math.round(topPrediction.score * 100 * 100) / 100, // Round to 2 decimal places
        allPredictions: predictions.map(p => ({
          label: p.label,
          confidence: Math.round(p.score * 100 * 100) / 100
        }))
      },
      diseaseInfo: diseaseDetails,
      timestamp: new Date().toISOString(),
      needsChatbot: !diseaseKey.includes('fresh') && !diseaseKey.includes('healthy')
    };

    console.log(`Prediction successful: ${topPrediction.label} (${result.prediction.confidence}%)`);
    res.json(result);

  } catch (error) {
    console.error('Prediction error:', error.message);
    res.status(500).json({ 
      error: 'Prediction failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Chatbot endpoint for treatment advice
 */
app.post('/api/chatbot', async (req, res) => {
  try {
    const { message, diseaseContext } = req.body;

    if (!message) {
      return res.status(400).json({ 
        error: 'No message provided',
        message: 'Please provide a message for the chatbot'
      });
    }

    // Create context for the chatbot based on disease information
    let context = '';
    if (diseaseContext) {
      context = `Cotton disease detected: ${diseaseContext.name}. ` +
                `Severity: ${diseaseContext.severity}. ` +
                `Symptoms include: ${diseaseContext.symptoms.join(', ')}. `;
    }

    const chatbotResponse = await queryChatbot(message, context);
    
    // Process chatbot response
    let responseText = '';
    if (Array.isArray(chatbotResponse) && chatbotResponse.length > 0) {
      responseText = chatbotResponse[0].generated_text || 
                    chatbotResponse[0].text || 
                    'I apologize, but I cannot provide a response right now.';
    } else {
      responseText = 'I apologize, but I cannot provide a response right now. Please try again.';
    }

    res.json({
      response: responseText.trim(),
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Chatbot error:', error.message);
    res.status(500).json({ 
      error: 'Chatbot query failed',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Get disease information
 */
app.get('/api/diseases', (req, res) => {
  res.json({
    diseases: Object.keys(diseaseInfo).map(key => ({
      key,
      info: diseaseInfo[key]
    }))
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Server error:', error);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🌱 Cotton Disease Detection API Server running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🤖 Model configuration:`);
  console.log(`   Local model: ${USE_LOCAL_MODEL ? '✅ Enabled' : '❌ Disabled'} (${LOCAL_MODEL_URL})`);
  console.log(`   Hugging Face: ${process.env.HUGGINGFACE_API_KEY ? '✅ Configured' : '❌ Missing'}`);
});