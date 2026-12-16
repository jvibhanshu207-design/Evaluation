import React from 'react';
import { Lock, ShieldCheck } from 'lucide-react';
import './PaymentFlyCoin.css';

/**
 * Full-screen "paying securely" overlay shown while a payment is authorizing.
 * A rupee coin flies left -> right with a motion trail. Pure CSS transforms.
 */
export default function PaymentFlyCoin({
  amount = 0,
  currency = '$',
  payeeName = 'LearnSphere EdTech',
  gatewayLabel = 'Razorpay Secure'
}) {
  return (
    <div className="pfc-overlay" role="status" aria-live="polite">
      <div className="pfc-card">
        <p className="pfc-paying-to">Paying securely to</p>
        <h3 className="pfc-payee">{payeeName}</h3>

        <div className="pfc-amount">
          <span className="pfc-currency">{currency}</span>
          {Number(amount).toFixed(2)}
        </div>

        <div className="pfc-track">
          <span className="pfc-track-line" />

          <div className="pfc-flyer">
            <span className="pfc-trail" />
            <span className="pfc-coin">
              <span className="pfc-coin-face">₹</span>
            </span>
          </div>

          <div className="pfc-shield">
            <ShieldCheck size={22} />
          </div>
        </div>

        <div className="pfc-status">
          <span className="pfc-dot" />
          <span>Authorizing with your bank…</span>
        </div>

        <div className="pfc-footer">
          <Lock size={11} />
          <span>{gatewayLabel}</span>
        </div>
      </div>
    </div>
  );
}