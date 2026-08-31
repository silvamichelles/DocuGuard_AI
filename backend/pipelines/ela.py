import io
import base64
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance


def generate_ela(image: Image.Image, quality: int = 90) -> tuple:
    """
    Generate Error Level Analysis heatmap.
    Amplifies compression artifacts to reveal tampered regions.
    Returns: (ela_array: np.ndarray, base64_png: str)
    """
    buffer = io.BytesIO()
    rgb = image.convert('RGB')
    rgb.save(buffer, format='JPEG', quality=quality)
    buffer.seek(0)
    compressed = Image.open(buffer).convert('RGB')

    original_arr = np.array(rgb, dtype=np.float32)
    compressed_arr = np.array(compressed, dtype=np.float32)

    ela_arr = np.abs(original_arr - compressed_arr)

    # Amplify 10x so subtle artifacts are visible
    ela_amplified = np.clip(ela_arr * 10, 0, 255)

    ela_image = Image.fromarray(ela_amplified.astype(np.uint8))

    output = io.BytesIO()
    ela_image.save(output, format='PNG')
    output.seek(0)
    b64 = 'data:image/png;base64,' + base64.b64encode(output.read()).decode('utf-8')

    return ela_amplified, b64


def preprocess_for_model(image: Image.Image, target_size: tuple = (256, 256)) -> np.ndarray:
    """
    Preprocess image for CNN model input using ELA transformation.
    The models were trained on ELA images — feed ELA, NOT raw RGB.
    This is the critical fix: brightness/contrast attacks create
    uniform ELA noise that the model correctly classifies as tampered.
    Returns: np.ndarray of shape (1, 256, 256, 3)
    """
    # Generate ELA image
    buffer = io.BytesIO()
    rgb = image.convert('RGB')
    rgb.save(buffer, format='JPEG', quality=90)
    buffer.seek(0)
    compressed = Image.open(buffer).convert('RGB')

    original_arr = np.array(rgb, dtype=np.float32)
    compressed_arr = np.array(compressed, dtype=np.float32)

    ela_arr = np.abs(original_arr - compressed_arr)
    ela_amplified = np.clip(ela_arr * 10, 0, 255)

    ela_img = Image.fromarray(ela_amplified.astype(np.uint8))
    ela_resized = ela_img.resize(target_size, Image.LANCZOS)

    arr = np.array(ela_resized, dtype=np.float32) / 255.0
    return np.expand_dims(arr, axis=0)