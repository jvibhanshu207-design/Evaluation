import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Keyboard,
  QrCode,
  CheckCircle2,
  XCircle,
  BookOpen,
  ArrowRight,
  Sparkles,
  Clock
} from 'lucide-react';
import Modal from '../common/Modal';
import { sound } from '../../utils/sound';

export default function QRScannerModal({
  isOpen,
  onClose,
  onResolveCode,
  sampleCodes = []
}) {
  const [mode, setMode] = useState('manual'); // 'manual' | 'camera'
  const [codeInput, setCodeInput] = useState('');
  const [result, setResult] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const scanTimerRef = useRef(null);
  const navigate = useNavigate();

  const stopCamera = () => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setResult(null);
      setCameraError('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (mode !== 'camera' || !isOpen) {
      stopCamera();
      return;
    }

    let cancelled = false;
    const startCamera = async () => {
      setCameraError('');
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera API is unavailable in this browser/context. Please use Manual Code Entry below.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);

        if ('BarcodeDetector' in window) {
          const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
          scanTimerRef.current = setInterval(async () => {
            if (!videoRef.current || videoRef.current.readyState < 2) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes && codes.length > 0) {
                const rawVal = codes[0].rawValue;
                if (rawVal) {
                  stopCamera();
                  setCodeInput(rawVal);
                  const res = onResolveCode(rawVal);
                  setResult(res);
                  if (res?.valid) sound.playSuccess();
                }
              }
            } catch {
              // continue scanning
            }
          }, 500);
        } else {
          setCameraError('Camera preview active, but live BarcodeDetector is unsupported in this browser. Use Manual Code Entry for instant verification.');
        }
      } catch {
        setCameraError('Camera permission denied or no camera device detected. Please use Manual Code Entry.');
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [mode, isOpen, onResolveCode]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    const res = onResolveCode(codeInput.trim());
    setResult(res);
    if (res?.valid) {
      sound.playSuccess();
    } else {
      sound.playClick();
    }
  };

  const handleQuickTest = (code) => {
    setCodeInput(code);
    const res = onResolveCode(code);
    setResult(res);
    if (res?.valid) sound.playSuccess();
    else sound.playClick();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="540px">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--cyan-accent)', fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <QrCode size={16} />
            <span>QR Verification & Check-In</span>
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '4px' }}>
            Scan or Enter QR Code
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
            Mark session attendance or inspect verified course details using a QR code or short code.
          </p>
        </div>

        {/* Mode Switch */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '5px', borderRadius: '12px' }}>
          <button
            type="button"
            onClick={() => setMode('manual')}
            className={mode === 'manual' ? 'gradient-border-btn' : 'glass-btn'}
            style={{ justifyContent: 'center', padding: '9px 12px', fontSize: '0.85rem', borderRadius: '9px' }}
          >
            <Keyboard size={15} />
            <span>Manual Code Entry</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={mode === 'camera' ? 'gradient-border-btn' : 'glass-btn'}
            style={{ justifyContent: 'center', padding: '9px 12px', fontSize: '0.85rem', borderRadius: '9px' }}
          >
            <Camera size={15} />
            <span>Camera Scanner</span>
          </button>
        </div>

        {mode === 'camera' && (
          <div className="glass-panel" style={{ padding: '14px', textAlign: 'center' }}>
            <video
              ref={videoRef}
              muted
              playsInline
              style={{
                width: '100%',
                maxHeight: '220px',
                borderRadius: '10px',
                background: '#050814',
                objectFit: 'cover',
                display: cameraActive ? 'block' : 'none'
              }}
            />
            {!cameraActive && !cameraError && (
              <p style={{ padding: '32px 12px', color: 'var(--text-secondary)', fontSize: '0.86rem' }}>
                Initializing camera scanner...
              </p>
            )}
            {cameraError && (
              <div style={{ padding: '12px', borderRadius: '10px', background: 'rgba(251, 191, 36, 0.12)', border: '1px solid rgba(251, 191, 36, 0.3)', color: '#FBBF24', fontSize: '0.82rem', marginTop: cameraActive ? '10px' : 0 }}>
                {cameraError}
              </div>
            )}
          </div>
        )}

        {/* Manual Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Attendance / Course QR Code or Payload
          </label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              type="text"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="e.g., ATT-JAVA-2026 or CRS-REACT-01"
              style={{
                flex: 1,
                padding: '11px 14px',
                borderRadius: '10px',
                background: 'rgba(0,0,0,0.25)',
                border: '1px solid var(--card-border)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.88rem'
              }}
            />
            <button type="submit" className="gradient-border-btn" style={{ padding: '10px 18px', borderRadius: '10px' }}>
              <span>Verify</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </form>

        {/* Quick Viva Demo Codes */}
        {sampleCodes.length > 0 && (
          <div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Sparkles size={12} color="var(--cyan-accent)" />
              <span>Quick Test Codes (Click to Verify):</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {sampleCodes.map((sc) => (
                <button
                  key={sc.code}
                  type="button"
                  onClick={() => handleQuickTest(sc.code)}
                  className="glass-btn"
                  style={{ padding: '5px 10px', fontSize: '0.74rem', fontFamily: 'var(--font-mono)' }}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Verification Result */}
        {result && (
          <div
            className="glass-panel animate-modal-pop"
            style={{
              padding: '16px',
              borderColor: result.valid
                ? 'rgba(52, 211, 153, 0.45)'
                : result.expired
                ? 'rgba(251, 191, 36, 0.45)'
                : 'rgba(244, 63, 94, 0.45)',
              background: result.valid
                ? 'rgba(52, 211, 153, 0.08)'
                : result.expired
                ? 'rgba(251, 191, 36, 0.08)'
                : 'rgba(244, 63, 94, 0.08)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
              {result.valid ? (
                <CheckCircle2 size={22} color="var(--emerald-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : result.expired ? (
                <Clock size={22} color="#FBBF24" style={{ flexShrink: 0, marginTop: '2px' }} />
              ) : (
                <XCircle size={22} color="var(--rose-accent)" style={{ flexShrink: 0, marginTop: '2px' }} />
              )}

              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', color: 'var(--text-primary)' }}>
                  {result.title}
                </div>
                <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                  {result.message}
                </p>

                {/* If Course QR Info */}
                {result.course && (
                  <div style={{ marginTop: '12px', padding: '12px', borderRadius: '10px', background: 'rgba(0,0,0,0.22)', border: '1px solid var(--card-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.92rem' }}>
                      <BookOpen size={15} color="var(--cyan-accent)" />
                      <span>{result.course.title}</span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Instructor: {result.course.instructor?.name || result.course.instructor} • {result.course.duration} • Rating: {result.course.rating}★
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/courses/${result.course.id}`);
                      }}
                      className="gradient-border-btn"
                      style={{ marginTop: '10px', padding: '7px 14px', fontSize: '0.8rem' }}
                    >
                      <span>Open Course Details</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
