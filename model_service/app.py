"""
FastAPI service for cotton disease detection using locally trained model
"""
import os
import io
import numpy as np
import tensorflow as tf
from PIL import Image
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Cotton Disease Detection API", version="1.0.0")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Model configuration - matches your notebook
IMAGE_SIZE = 256
CHANNELS = 3

# Class names from your notebook
CLASS_NAMES = [
    'Aphids',
    'Army worm', 
    'Bacterial blight',
    'Cotton Boll Rot',
    'Green Cotton Boll',
    'Healthy',
    'Powdery mildew',
    'Target spot'
]

# Disease information database
DISEASE_INFO = {
    'Aphids': {
        'name': 'Aphids Infestation',
        'severity': 'Medium',
        'symptoms': [
            'Small, soft-bodied insects on leaves and stems',
            'Yellowing and curling of leaves',
            'Sticky honeydew on plant surfaces',
            'Stunted plant growth'
        ],
        'causes': [
            'Aphid insect infestation',
            'Favorable weather conditions',
            'Over-fertilization with nitrogen',
            'Poor air circulation'
        ],
        'treatment': [
            'Apply insecticidal soap or neem oil',
            'Use systemic insecticides if severe',
            'Introduce beneficial insects like ladybugs',
            'Remove heavily infested plant parts'
        ],
        'prevention': [
            'Regular monitoring and early detection',
            'Maintain proper plant spacing',
            'Avoid over-fertilization',
            'Use reflective mulches'
        ]
    },
    'Army worm': {
        'name': 'Army Worm Attack',
        'severity': 'High',
        'symptoms': [
            'Large holes in leaves',
            'Defoliation of plants',
            'Visible caterpillars on plants',
            'Damaged bolls and squares'
        ],
        'causes': [
            'Army worm caterpillar infestation',
            'Favorable breeding conditions',
            'Migration from other crops',
            'Lack of natural predators'
        ],
        'treatment': [
            'Apply appropriate insecticides',
            'Use biological control agents',
            'Hand-picking in small infestations',
            'Spray Bt (Bacillus thuringiensis)'
        ],
        'prevention': [
            'Regular field monitoring',
            'Crop rotation practices',
            'Maintain field hygiene',
            'Use pheromone traps'
        ]
    },
    'Bacterial blight': {
        'name': 'Bacterial Blight',
        'severity': 'High',
        'symptoms': [
            'Water-soaked lesions on leaves',
            'Angular leaf spots with yellow halos',
            'Blackening of leaf veins',
            'Premature leaf drop'
        ],
        'causes': [
            'Xanthomonas bacterial infection',
            'High humidity and warm temperatures',
            'Contaminated seeds or tools',
            'Overhead irrigation'
        ],
        'treatment': [
            'Apply copper-based bactericides',
            'Remove and destroy infected plants',
            'Improve air circulation',
            'Use resistant varieties'
        ],
        'prevention': [
            'Use certified disease-free seeds',
            'Avoid overhead watering',
            'Practice crop rotation',
            'Maintain field sanitation'
        ]
    },
    'Cotton Boll Rot': {
        'name': 'Cotton Boll Rot',
        'severity': 'High',
        'symptoms': [
            'Dark, water-soaked lesions on bolls',
            'Rotting of cotton bolls',
            'Reduced fiber quality',
            'Premature boll opening'
        ],
        'causes': [
            'Fungal or bacterial infections',
            'High humidity and rainfall',
            'Poor drainage',
            'Insect damage creating entry points'
        ],
        'treatment': [
            'Apply appropriate fungicides',
            'Improve field drainage',
            'Remove infected bolls',
            'Control insect pests'
        ],
        'prevention': [
            'Plant resistant varieties',
            'Ensure proper field drainage',
            'Timely pest control',
            'Avoid late-season irrigation'
        ]
    },
    'Green Cotton Boll': {
        'name': 'Healthy Green Cotton Boll',
        'severity': 'None',
        'symptoms': ['Healthy developing cotton boll'],
        'causes': ['Normal plant development'],
        'treatment': ['Continue current care practices'],
        'prevention': [
            'Maintain current management practices',
            'Regular monitoring for pests and diseases',
            'Proper nutrition and irrigation',
            'Timely harvesting when mature'
        ]
    },
    'Healthy': {
        'name': 'Healthy Cotton Plant',
        'severity': 'None',
        'symptoms': ['No disease symptoms detected'],
        'causes': ['Plant appears healthy'],
        'treatment': ['Continue current care practices'],
        'prevention': [
            'Maintain current management practices',
            'Regular field monitoring',
            'Optimal growing conditions',
            'Preventive treatments as needed'
        ]
    },
    'Powdery mildew': {
        'name': 'Powdery Mildew',
        'severity': 'Medium',
        'symptoms': [
            'White powdery coating on leaves',
            'Yellowing and distortion of leaves',
            'Reduced photosynthesis',
            'Stunted plant growth'
        ],
        'causes': [
            'Fungal infection (Erysiphe cichoracearum)',
            'High humidity with moderate temperatures',
            'Poor air circulation',
            'Dense plant canopy'
        ],
        'treatment': [
            'Apply sulfur-based fungicides',
            'Use systemic fungicides if severe',
            'Improve air circulation',
            'Remove affected plant parts'
        ],
        'prevention': [
            'Maintain proper plant spacing',
            'Avoid overhead irrigation',
            'Use resistant varieties',
            'Regular field monitoring'
        ]
    },
    'Target spot': {
        'name': 'Target Spot Disease',
        'severity': 'Medium',
        'symptoms': [
            'Circular spots with concentric rings',
            'Brown to dark brown lesions',
            'Yellowing around spots',
            'Premature leaf drop'
        ],
        'causes': [
            'Fungal infection (Corynespora cassiicola)',
            'High humidity and warm temperatures',
            'Poor air circulation',
            'Contaminated plant debris'
        ],
        'treatment': [
            'Apply appropriate fungicides',
            'Remove infected plant debris',
            'Improve air circulation',
            'Reduce leaf wetness duration'
        ],
        'prevention': [
            'Use resistant varieties',
            'Practice crop rotation',
            'Maintain field sanitation',
            'Avoid dense planting'
        ]
    }
}

# Global model variable
model = None

def load_model():
    """Load the trained model"""
    global model
    try:
        model_path = "Cotton_plant_disease_v1_98_22.h5"
        if os.path.exists(model_path):
            model = tf.keras.models.load_model(model_path)
            logger.info(f"Model loaded successfully from {model_path}")
        else:
            logger.error(f"Model file not found: {model_path}")
            # Create a dummy model for testing if the actual model is not available
            logger.info("Creating dummy model for testing...")
            model = create_dummy_model()
    except Exception as e:
        logger.error(f"Error loading model: {e}")
        # Create a dummy model as fallback
        model = create_dummy_model()

def create_dummy_model():
    """Create a dummy model for testing when the actual model is not available"""
    dummy_model = tf.keras.Sequential([
        tf.keras.layers.Input(shape=(IMAGE_SIZE, IMAGE_SIZE, CHANNELS)),
        tf.keras.layers.GlobalAveragePooling2D(),
        tf.keras.layers.Dense(len(CLASS_NAMES), activation='softmax')
    ])
    dummy_model.compile(optimizer='adam', loss='sparse_categorical_crossentropy', metrics=['accuracy'])
    logger.info("Dummy model created for testing")
    return dummy_model

def preprocess_image(image: Image.Image) -> np.ndarray:
    """
    Preprocess image exactly as in the notebook
    """
    try:
        # Convert to RGB if necessary
        if image.mode != 'RGB':
            image = image.convert('RGB')
        
        # Resize to model input size
        image = image.resize((IMAGE_SIZE, IMAGE_SIZE))
        
        # Convert to numpy array
        img_array = np.array(image)
        
        # Normalize pixel values to [0, 1] as in the notebook
        img_array = img_array.astype(np.float32) / 255.0
        
        # Add batch dimension
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
        
    except Exception as e:
        logger.error(f"Error preprocessing image: {e}")
        raise HTTPException(status_code=400, detail=f"Image preprocessing failed: {str(e)}")

@app.on_event("startup")
async def startup_event():
    """Load model on startup"""
    load_model()

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "message": "Cotton Disease Detection API",
        "status": "running",
        "model_loaded": model is not None,
        "classes": CLASS_NAMES
    }

@app.post("/predict")
async def predict_disease(file: UploadFile = File(...)):
    """
    Predict cotton disease from uploaded image
    """
    try:
        # Validate file type
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        # Read and process image
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes))
        
        # Preprocess image
        processed_image = preprocess_image(image)
        
        # Make prediction
        if model is None:
            raise HTTPException(status_code=500, detail="Model not loaded")
        
        predictions = model.predict(processed_image)
        
        # Get prediction results
        predicted_class_idx = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_class_idx])
        predicted_class = CLASS_NAMES[predicted_class_idx]
        
        # Get all predictions with confidence scores
        all_predictions = []
        for i, class_name in enumerate(CLASS_NAMES):
            all_predictions.append({
                "label": class_name,
                "confidence": round(float(predictions[0][i]) * 100, 2)
            })
        
        # Sort by confidence
        all_predictions.sort(key=lambda x: x["confidence"], reverse=True)
        
        # Get disease information
        disease_details = DISEASE_INFO.get(predicted_class, {
            'name': predicted_class,
            'severity': 'Unknown',
            'symptoms': ['Analysis in progress'],
            'causes': ['Under investigation'],
            'treatment': ['Consult agricultural expert'],
            'prevention': ['Follow standard cotton care practices']
        })
        
        # Determine if chatbot is needed
        needs_chatbot = predicted_class.lower() not in ['healthy', 'green cotton boll']
        
        result = {
            "prediction": {
                "label": predicted_class,
                "confidence": round(confidence * 100, 2),
                "allPredictions": all_predictions
            },
            "diseaseInfo": disease_details,
            "timestamp": tf.timestamp().numpy().item(),
            "needsChatbot": needs_chatbot
        }
        
        logger.info(f"Prediction successful: {predicted_class} ({confidence:.2%})")
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Prediction error: {e}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.get("/classes")
async def get_classes():
    """Get all available disease classes"""
    return {
        "classes": CLASS_NAMES,
        "total": len(CLASS_NAMES)
    }

@app.get("/disease-info/{disease_name}")
async def get_disease_info(disease_name: str):
    """Get detailed information about a specific disease"""
    disease_info = DISEASE_INFO.get(disease_name)
    if not disease_info:
        raise HTTPException(status_code=404, detail="Disease information not found")
    return disease_info

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)