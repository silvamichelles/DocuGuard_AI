import numpy as np
from tensorflow.keras.models import load_model
from config import MODEL_PATHS, THRESHOLD


class DocuGuardEnsemble:
    """
    Loads all 3 DocuGuard models and performs 2/3 majority voting.
    Each model independently classifies: Authentic (<=0.5) or Forged (>0.5).
    Final verdict requires at least 2 models to agree.
    """
    _instance = None

    def __init__(self, model_paths: list):
        self.models = []
        for i, path in enumerate(model_paths):
            print(f'Loading model {i+1}/{len(model_paths)}: {path}...')
            try:
                self.models.append(load_model(str(path)))
                print(f'  Model {i+1} loaded OK')
            except Exception as e:
                print(f'  Model {i+1} failed: {e}')
        print(f'Ensemble ready: {len(self.models)} model(s) loaded.')

    @classmethod
    def get_instance(cls, model_paths: list = None):
        if cls._instance is None and model_paths:
            cls._instance = cls(model_paths)
        return cls._instance

    def predict(self, image_array: np.ndarray) -> dict:
        """
        Run inference with all models and return 2/3 majority vote result.
        image_array: np.ndarray shape (1, 256, 256, 3)
        """
        model_results = []
        votes_forged = 0
        votes_authentic = 0

        for i, model in enumerate(self.models):
            try:
                raw = model.predict(image_array, verbose=0)
                confidence = float(raw[0][0])
                verdict = 'Forged' if confidence > THRESHOLD else 'Authentic'
                model_results.append({
                    'model': f'Model {i+1}',
                    'confidence': round(confidence, 4),
                    'confidence_percent': f'{confidence * 100:.1f}%',
                    'verdict': verdict
                })
                if verdict == 'Forged':
                    votes_forged += 1
                else:
                    votes_authentic += 1
            except Exception as e:
                model_results.append({
                    'model': f'Model {i+1}',
                    'confidence': None,
                    'confidence_percent': 'Error',
                    'verdict': 'Error',
                    'error': str(e)
                })

        # 2/3 majority vote
        final_verdict = 'Forged' if votes_forged >= 2 else 'Authentic'

        # Average confidence across valid models
        valid = [r for r in model_results if r['confidence'] is not None]
        avg_confidence = round(sum(r['confidence'] for r in valid) / len(valid), 4) if valid else 0.0

        return {
            'model_results': model_results,
            'votes_forged': votes_forged,
            'votes_authentic': votes_authentic,
            'avg_confidence': avg_confidence,
            'avg_confidence_percent': f'{avg_confidence * 100:.1f}%',
            'verdict': final_verdict,
            'vote_summary': f'{votes_forged}/3 models detected forgery'
        }


# Backward-compat alias
class DocuGuardPredictor:
    _instance = None

    @classmethod
    def get_instance(cls, model_path: str = None):
        return DocuGuardEnsemble.get_instance()
