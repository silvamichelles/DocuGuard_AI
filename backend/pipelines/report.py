def build_final_verdict(cnn_verdict: str, ssim_score: float | None, comparator_result: dict | None = None) -> tuple:
    """
    Smart multi-signal verdict combining:
      1. CNN ensemble vote (3 models, 2/3 majority)
      2. SSIM structural similarity (threshold: 0.75)
      3. Histogram correlation (threshold: 0.97) — catches brightness/contrast attacks
      4. Brightness delta (threshold: 15 pixel units) — catches exposure manipulation
      5. Edge SSIM (threshold: 0.50) — catches structural forgeries

    Any 2+ suspicious signals = Forged.
    1 suspicious signal = Uncertain (unless CNN says Forged, then Forged).
    """
    # ── Extract comparator signals ─────────────────────────────────────────
    hist_corr       = comparator_result.get('histogram_correlation')    if comparator_result else None
    brightness_delta= comparator_result.get('brightness_delta')         if comparator_result else None
    edge_ssim       = comparator_result.get('edge_ssim')                if comparator_result else None
    multi_verdict   = comparator_result.get('multi_metric_verdict', '') if comparator_result else ''
    multi_reason    = comparator_result.get('multi_metric_reason', '')  if comparator_result else ''

    # ── CNN vote ──────────────────────────────────────────────────────────
    cnn_forged    = (cnn_verdict == 'Forged')
    cnn_uncertain = (cnn_verdict == 'Uncertain')

    # ── SSIM signal ───────────────────────────────────────────────────────
    ssim_low = (ssim_score is not None and ssim_score < 0.75)

    # ── Histogram signal ──────────────────────────────────────────────────
    hist_suspicious = (hist_corr is not None and hist_corr < 0.97)

    # ── Brightness signal ─────────────────────────────────────────────────
    brightness_suspicious = (brightness_delta is not None and brightness_delta > 15.0)

    # ── Edge signal ───────────────────────────────────────────────────────
    edge_suspicious = (edge_ssim is not None and edge_ssim < 0.50)

    # ── Count suspicious comparator signals ───────────────────────────────
    comparator_flags = sum([ssim_low, hist_suspicious, brightness_suspicious, edge_suspicious])

    # ─────────────────────────────────────────────────────────────────────
    # Decision tree
    # ─────────────────────────────────────────────────────────────────────

    # CNN says Forged → always Forged
    if cnn_forged:
        if comparator_flags >= 2:
            return 'Forged', (
                f'CNN detected pixel-level tampering AND multiple image anomalies found: {multi_reason}'
            )
        elif comparator_flags == 1:
            return 'Forged', 'CNN detected pixel-level tampering in the document'
        else:
            return 'Forged', 'CNN detected pixel-level tampering in the document'

    # CNN says Uncertain + comparator has flags
    if cnn_uncertain:
        if comparator_flags >= 2:
            return 'Forged', f'CNN analysis inconclusive but multiple image anomalies confirm forgery: {multi_reason}'
        elif comparator_flags == 1:
            return 'Uncertain', f'CNN inconclusive and one anomaly detected — manual review recommended'
        else:
            return 'Uncertain', 'CNN analysis is inconclusive — manual review by an officer is recommended'

    # CNN says Authentic — rely on comparator
    if cnn_verdict == 'Authentic':
        if comparator_flags >= 2:
            # Strong comparator signal overrides CNN
            return 'Forged', f'Document image has been manipulated: {multi_reason}'
        elif hist_suspicious and brightness_suspicious:
            # Specific combination: brightness+histogram = clear brightness attack
            return 'Forged', (
                f'Image brightness/contrast was altered — '
                f'histogram correlation {hist_corr*100:.1f}%, '
                f'brightness shift {brightness_delta:.1f} units'
            )
        elif comparator_flags == 1:
            return 'Uncertain', f'Document appears mostly genuine but one anomaly was detected — manual review recommended'
        else:
            if ssim_score is not None:
                return 'Authentic', f'No tampering detected. Structural similarity {ssim_score*100:.1f}%, colour distribution normal'
            return 'Authentic', 'No pixel-level tampering detected by AI analysis'

    # Fallback
    if comparator_flags >= 2:
        return 'Forged', f'Image anomalies detected: {multi_reason}'
    return 'Uncertain', 'Unable to determine verdict — please resubmit a clearer image'