import React, { useMemo, useState } from 'react';
import { Download, Eye, Copy, Check, QrCode, Clock, AlertTriangle } from 'lucide-react';
import { generateQRMatrix, downloadQRPng } from '../../utils/qrCode';
import Modal from '../common/Modal';
import { sound } from '../../utils/sound';

export default function QRCodeDisplay({
  value,
  codeLabel,
  title,
  subtitle,
  size = 180,
  expiresAt = null,
  isActive = true,
  downloadFilename = 'learnsphere-qr.png',
  compact = false
}) {
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const matrix = useMemo(() => generateQRMatrix(value || codeLabel || 'LEARNSPHERE'), [value, codeLabel]);
  const isExpired = !isActive || (expiresAt && Date.now() > new Date(expiresAt).getTime());

  const handleCopy = () => {
    const text = codeLabel || value;
    if (navigator.clipboard && text) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    sound.playClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    sound.playSuccess();
    downloadQRPng(value || codeLabel || 'LEARNSPHERE', downloadFilename);
  };

  const renderSvg = (px) => {
    const margin = 3;
    const total = matrix.size + margin * 2;
    return (
      <svg
        width={px}
        height={px}
        viewBox={`0 0 ${total} ${total}`}
        shapeRendering="crispEdges"
        style={{
          background: '#FFFFFF',
          borderRadius: '12px',
          display: 'block',
          boxShadow: '0 8px 24px rgba(0,0,0,0.28)'
        }}
        role="img"
        aria-label={title ? `QR Code for ${title}` : 'QR Code'}
      >
        <rect x="0" y="0" width={total} height={total} fill="#FFFFFF" />
        {matrix.modules.map((row, r) =>
          row.map((cell, c) =>
            cell ? (
              <rect
                key={`${r}-${c}`}
                x={c + margin}
                y={r + margin}
                width={1}
                height={1}
                fill="#080B18"
              />
            ) : null
          )
        )}
      </svg>
    );
  };

  return (
    <>
      <div
        className="glass-panel"
        style={{
          padding: compact ? '14px' : '18px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '12px',
          textAlign: 'center',
          position: 'relative',
          borderColor: isExpired ? 'rgba(244, 63, 94, 0.35)' : 'var(--card-border)'
        }}
      >
        {/* Status Pill */}
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <span
            className={`pill-badge ${isExpired ? 'badge-danger' : 'badge-positive'}`}
            style={{ fontSize: '0.72rem' }}
          >
            {isExpired ? <AlertTriangle size={11} /> : <Clock size={11} />}
            {isExpired ? 'Expired / Inactive' : 'Active QR'}
          </span>

          {codeLabel && (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.76rem',
                fontWeight: 700,
                color: 'var(--cyan-accent)',
                background: 'rgba(34, 211, 238, 0.1)',
                padding: '3px 8px',
                borderRadius: '6px',
                border: '1px solid rgba(34, 211, 238, 0.25)'
              }}
            >
              {codeLabel}
            </span>
          )}
        </div>

        {/* QR Graphic */}
        <div style={{ position: 'relative', opacity: isExpired ? 0.5 : 1 }}>
          {renderSvg(size)}
        </div>

        {(title || subtitle) && (
          <div>
            {title && (
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                {title}
              </div>
            )}
            {subtitle && (
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {subtitle}
              </div>
            )}
          </div>
        )}

        {/* Controls */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', width: '100%' }}>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            className="glass-btn"
            style={{ padding: '7px 12px', fontSize: '0.78rem' }}
          >
            <Eye size={14} />
            <span>Preview</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="gradient-border-btn"
            style={{ padding: '7px 13px', fontSize: '0.78rem' }}
          >
            <Download size={14} />
            <span>Download PNG</span>
          </button>

          {codeLabel && (
            <button
              type="button"
              onClick={handleCopy}
              className="glass-btn"
              style={{ padding: '7px 12px', fontSize: '0.78rem' }}
            >
              {copied ? <Check size={14} color="var(--emerald-accent)" /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy Code'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      <Modal isOpen={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth="460px">
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', paddingTop: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--cyan-accent)', fontWeight: 700 }}>
            <QrCode size={18} />
            <span>QR Code Preview</span>
          </div>

          {title && <h3 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{title}</h3>}
          {subtitle && <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: '-10px' }}>{subtitle}</p>}

          <div style={{ padding: '14px', background: '#fff', borderRadius: '16px' }}>
            {renderSvg(260)}
          </div>

          {codeLabel && (
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1rem', fontWeight: 700, color: 'var(--electric-violet)' }}>
              Manual Code: {codeLabel}
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center' }}>
            <button type="button" onClick={handleDownload} className="gradient-border-btn">
              <Download size={16} />
              <span>Download High-Res PNG</span>
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
