from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
import numpy as np
from PIL import Image

app = Flask(__name__)
CORS(app)

# දැන් මොඩල් එක හරියටම Load වෙයි
model = load_model('docuguard_model.keras')

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'result': 'No file'})
    
    file = request.files['file']
    img = Image.open(file.stream).convert('RGB').resize((256, 256))
    img_array = np.array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    prediction = model.predict(img_array)
    result = "Tampered" if prediction[0][0] > 0.5 else "Authentic"
    
    return jsonify({'result': result})

if __name__ == '__main__':
    app.run(port=5000)