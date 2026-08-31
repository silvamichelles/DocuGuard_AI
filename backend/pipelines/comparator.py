import cv2
import numpy as np
import base64
import io
from PIL import Image

try:
    from skimage.metrics import structural_similarity as ssim
    SSIM_AVAILABLE = True
except ImportError:
    SSIM_AVAILABLE = False
    print('WARNING: scikit-image not installed. SSIM comparison unavailable.')


class DocumentComparator:
    TARGET_SIZE = (256, 256)

    # Thresholds — tightened to catch brightness/contrast attacks
    SSIM_FORGERY_THRESHOLD   = 0.75   # was 0.60 — too lenient
    SSIM_UNCERTAIN_THRESHOLD = 0.85
    HIST_FORGERY_THRESHOLD   = 0.97   # histogram correlation < 0.97 = suspicious
    BRIGHTNESS_FORGERY_DELTA = 15.0   # mean pixel brightness diff > 15 = suspicious

    def compare(self, user_image: Image.Image, original_path: str) -> dict:
        """
        Multi-metric comparison: SSIM + Histogram + Brightness + Edge Structure.
        Catches brightness/contrast attacks, colour shifts, and structural forgeries.
        """
        if not SSIM_AVAILABLE:
            return {
                'ssim_score': None, 'similarity_percent': 'N/A',
                'ssim_verdict': 'Unavailable', 'diff_heatmap_b64': None,
                'histogram_correlation': None, 'brightness_delta': None,
                'multi_metric_verdict': 'Unavailable',
                'error': 'scikit-image not installed'
            }

        try:
            # ── Load originals ──────────────────────────────────────────
            original_rgb = Image.open(original_path).convert('RGB').resize(self.TARGET_SIZE)
            user_rgb     = user_image.convert('RGB').resize(self.TARGET_SIZE)

            orig_arr = np.array(original_rgb, dtype=np.float32)
            user_arr = np.array(user_rgb,     dtype=np.float32)

            # ── 1. SSIM on grayscale ─────────────────────────────────────
            orig_gray = np.array(original_rgb.convert('L'))
            user_gray = np.array(user_rgb.convert('L'))
            ssim_score, diff = ssim(orig_gray, user_gray, full=True)
            ssim_score = float(ssim_score)

            # ── 2. Histogram Correlation (catches brightness/contrast) ────
            hist_corr = self._histogram_correlation(orig_arr, user_arr)

            # ── 3. Mean Brightness Difference ────────────────────────────
            orig_brightness = float(np.mean(orig_arr))
            user_brightness = float(np.mean(user_arr))
            brightness_delta = abs(orig_brightness - user_brightness)

            # ── 4. Edge SSIM (catches structural changes) ─────────────────
            orig_edges = cv2.Canny(orig_gray, 50, 150)
            user_edges = cv2.Canny(user_gray, 50, 150)
            edge_ssim  = float(ssim(orig_edges, user_edges))

            # ── Build difference heatmap ──────────────────────────────────
            diff_visual  = (np.abs(diff) * 255).astype(np.uint8)
            diff_color   = cv2.applyColorMap(diff_visual, cv2.COLORMAP_JET)
            _, buf        = cv2.imencode('.png', diff_color)
            heatmap_b64  = 'data:image/png;base64,' + base64.b64encode(buf).decode('utf-8')

            # ── Multi-metric verdict ──────────────────────────────────────
            multi_verdict, multi_reason = self._multi_verdict(
                ssim_score, hist_corr, brightness_delta, edge_ssim
            )

            return {
                # Core SSIM
                'ssim_score':         round(ssim_score, 4),
                'similarity_percent': f'{ssim_score * 100:.1f}%',
                'ssim_verdict':       self._classify_ssim(ssim_score),
                'diff_heatmap_b64':   heatmap_b64,
                # Histogram
                'histogram_correlation':         round(hist_corr, 4),
                'histogram_correlation_percent': f'{hist_corr * 100:.1f}%',
                # Brightness
                'brightness_delta':   round(brightness_delta, 2),
                'orig_brightness':    round(orig_brightness, 2),
                'user_brightness':    round(user_brightness, 2),
                # Edge
                'edge_ssim':          round(edge_ssim, 4),
                # Combined
                'multi_metric_verdict': multi_verdict,
                'multi_metric_reason':  multi_reason,
            }

        except Exception as e:
            import traceback
            traceback.print_exc()
            return {
                'ssim_score': None, 'similarity_percent': 'Error',
                'ssim_verdict': 'Error', 'diff_heatmap_b64': None,
                'histogram_correlation': None, 'brightness_delta': None,
                'multi_metric_verdict': 'Error', 'error': str(e)
            }

    # ── helpers ────────────────────────────────────────────────────────────

    def _histogram_correlation(self, orig: np.ndarray, user: np.ndarray) -> float:
        """Compare per-channel colour histograms. Returns avg correlation 0–1."""
        correlations = []
        for ch in range(3):
            hist_orig = cv2.calcHist([orig[:,:,ch].astype(np.uint8)], [0], None, [256], [0,256])
            hist_user = cv2.calcHist([user[:,:,ch].astype(np.uint8)], [0], None, [256], [0,256])
            corr = cv2.compareHist(hist_orig, hist_user, cv2.HISTCMP_CORREL)
            correlations.append(corr)
        return float(np.mean(correlations))

    def _classify_ssim(self, score: float) -> str:
        if score >= self.SSIM_UNCERTAIN_THRESHOLD:
            return 'High Match'
        if score >= self.SSIM_FORGERY_THRESHOLD:
            return 'Medium Match'
        return 'Low Match'

    def _multi_verdict(self, ssim_score, hist_corr, brightness_delta, edge_ssim) -> tuple:
        """
        Combine all 4 metrics into a final comparator verdict.
        Each metric votes independently — 2+ suspicious signals = Forged.
        """
        suspicious = []

        if ssim_score < self.SSIM_FORGERY_THRESHOLD:
            suspicious.append(f'structural similarity too low ({ssim_score*100:.1f}%)')

        if hist_corr < self.HIST_FORGERY_THRESHOLD:
            suspicious.append(f'colour distribution altered (histogram correlation {hist_corr*100:.1f}%)')

        if brightness_delta > self.BRIGHTNESS_FORGERY_DELTA:
            suspicious.append(f'brightness shifted by {brightness_delta:.1f} pixel units')

        if edge_ssim < 0.50:
            suspicious.append(f'document structure changed (edge similarity {edge_ssim*100:.1f}%)')

        if len(suspicious) == 0:
            return 'Authentic', 'All image metrics match the original within acceptable tolerances'
        elif len(suspicious) == 1:
            return 'Uncertain', f'Minor anomaly detected: {suspicious[0]}'
        else:
            return 'Forged', 'Multiple anomalies detected: ' + '; '.join(suspicious)