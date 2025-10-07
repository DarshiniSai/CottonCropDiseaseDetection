"""
Startup script for the model service
"""
import uvicorn
import os

if __name__ == "__main__":
    # Get port from environment or default to 8000
    port = int(os.getenv("PORT", 8000))
    
    print(f"Starting Cotton Disease Detection Model Service on port {port}")
    print("Make sure your model file 'Cotton_plant_disease_v1_98_22.h5' is in this directory")
    
    uvicorn.run(
        "app:app",
        host="0.0.0.0",
        port=port,
        reload=True,
        log_level="info"
    )