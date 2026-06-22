'use strict';

'use client';

import React, { useState, useEffect } from 'react';
import { CheckSquare, Scan, Keyboard, ShieldCheck, XCircle, Loader2, ArrowRight, CheckCircle2, RotateCcw, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { Html5QrcodeScanner } from 'html5-qrcode';

interface RedeemClientProps {
  business: {
    id: string;
    name: string;
    status: string;
  };
}

export default function RedeemClient({ business }: RedeemClientProps) {
  const [manualCode, setManualCode] = useState('');
  const [redeemState, setRedeemState] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS' | 'ERROR'>('IDLE');
  
  // Scanned Details
  const [successDetails, setSuccessDetails] = useState<{
    offerTitle: string;
    customerName: string;
    redeemedAt: string;
  } | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [cameraActive, setCameraActive] = useState(false);

  // Initialize html5-qrcode scanner on camera activation
  useEffect(() => {
    let scanner: Html5QrcodeScanner | null = null;

    if (cameraActive && redeemState === 'IDLE') {
      scanner = new Html5QrcodeScanner(
        'qr-reader-target',
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        /* verbose= */ false
      );

      scanner.render(
        async (decodedText) => {
          // Success callback: stop scanner and submit code
          if (scanner) {
            scanner.clear().catch(err => console.error('Error clearing scanner', err));
          }
          setCameraActive(false);
          await triggerRedemption(decodedText);
        },
        (error) => {
          // Silent scan errors (occurring during frame checks)
        }
      );
    }

    return () => {
      if (scanner) {
        scanner.clear().catch(err => console.error('Clean up scanner error', err));
      }
    };
  }, [cameraActive, redeemState]);

  const triggerRedemption = async (code: string) => {
    if (!code || !code.trim()) return;

    setRedeemState('PROCESSING');
    setErrorMessage('');

    try {
      const res = await fetch('/api/vouchers/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Redemption failed');
      }

      setSuccessDetails({
        offerTitle: data.offerTitle,
        customerName: data.customerName,
        redeemedAt: new Date(data.redeemedAt).toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      });

      setRedeemState('SUCCESS');
      
      // Fire celebration confetti
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.5 },
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Something went wrong during verification');
      setRedeemState('ERROR');
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await triggerRedemption(manualCode);
  };

  const resetScanner = () => {
    setRedeemState('IDLE');
    setSuccessDetails(null);
    setErrorMessage('');
    setManualCode('');
    setCameraActive(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Title */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 text-center sm:text-left">
        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
          <CheckSquare className="h-6 w-6 text-indigo-500" /> Redemption Center
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Verify and redeem customer QR vouchers. Double redemption is blocked automatically.
        </p>
      </div>

      {/* Main Panel Card */}
      <div className="bg-white dark:bg-slate-900 shadow-xl rounded-2xl border border-slate-100 dark:border-slate-800 overflow-hidden">
        {/* Verification Active Screen */}
        {redeemState === 'IDLE' && (
          <div className="p-8 space-y-8">
            {/* Mode selection buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setCameraActive(!cameraActive)}
                className={`flex flex-col items-center justify-center p-6 rounded-2xl border transition-all ${
                  cameraActive
                    ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/20 text-indigo-600 dark:text-indigo-400 font-bold'
                    : 'border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400/50 text-slate-650 dark:text-slate-350 bg-slate-50/50 dark:bg-slate-950/20'
                }`}
              >
                <Scan className="h-8 w-8 mb-2" />
                <span className="text-sm font-bold">QR Code Scanner</span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">Scan using device camera</span>
              </button>

              <div className="flex flex-col items-center justify-center p-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-650 dark:text-slate-350">
                <Keyboard className="h-8 w-8 mb-2" />
                <span className="text-sm font-bold">Manual Input Fallback</span>
                <span className="text-xs text-slate-400 dark:text-slate-500 mt-1">Type voucher code below</span>
              </div>
            </div>

            {/* Camera feed mounting block */}
            {cameraActive && (
              <div className="space-y-4">
                <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase text-center tracking-wider">
                  Align Voucher QR Code in Scanner
                </h4>
                <div className="max-w-md mx-auto rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-black">
                  <div id="qr-reader-target" className="w-full" />
                </div>
                <div className="text-center">
                  <button
                    onClick={() => setCameraActive(false)}
                    className="text-xs font-bold text-rose-500 hover:underline"
                  >
                    Cancel Camera Scan
                  </button>
                </div>
              </div>
            )}

            {/* Manual Form entry */}
            {!cameraActive && (
              <form onSubmit={handleManualSubmit} className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Enter Alphanumeric Voucher Code
                  </label>
                  <div className="mt-2 flex gap-3">
                    <input
                      type="text"
                      value={manualCode}
                      onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                      className="block flex-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 py-3 px-4 text-base focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-950 focus:outline-hidden text-slate-950 dark:text-white font-mono tracking-widest placeholder-slate-400"
                      placeholder="e.g. CH-XXXX-YYYY"
                      required
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-md shadow-indigo-500/10 transition-all hover:scale-102 active:scale-98"
                    >
                      Redeem <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Verifying Spinner Screen */}
        {redeemState === 'PROCESSING' && (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-4">
            <Loader2 className="h-10 w-10 text-indigo-600 dark:text-indigo-400 animate-spin" />
            <div className="space-y-1">
              <h4 className="text-md font-bold text-slate-900 dark:text-white">Verifying Voucher...</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Performing database check and logging audit trails.
              </p>
            </div>
          </div>
        )}

        {/* Successful Redemption Screen */}
        {redeemState === 'SUCCESS' && successDetails && (
          <div className="p-8 text-center space-y-6 flex flex-col items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-200/30">
              <CheckCircle2 className="h-10 w-10 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">Redemption Success!</h3>
              <p className="text-sm text-slate-650 dark:text-slate-400 max-w-sm">
                Voucher has been validated and status updated to <strong>REDEEMED</strong>.
              </p>
            </div>

            {/* Audit Summary Box */}
            <div className="bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-850/80 w-full max-w-sm text-left space-y-3">
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Offer Claimed:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{successDetails.offerTitle}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Customer name:</span>
                <span className="font-bold text-slate-850 dark:text-white">{successDetails.customerName}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Scan Time:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{successDetails.redeemedAt}</span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-dashed border-slate-200 dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">Auditing Status:</span>
                <span className="flex items-center gap-1 text-emerald-600 font-bold">
                  <ShieldCheck className="h-3.5 w-3.5" /> Immutable Logged
                </span>
              </div>
            </div>

            <button
              onClick={resetScanner}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 dark:bg-indigo-50 dark:hover:bg-indigo-100 dark:text-slate-950 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" /> Verify Another Voucher
            </button>
          </div>
        )}

        {/* Failed Verification Error Screen */}
        {redeemState === 'ERROR' && (
          <div className="p-8 text-center space-y-6 flex flex-col items-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 dark:bg-rose-950/20 text-rose-650 dark:text-rose-450 border border-rose-200/30">
              <XCircle className="h-10 w-10 animate-shake" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">Verification Rejected</h3>
              <p className="text-sm text-slate-650 dark:text-slate-400 max-w-sm">
                The voucher coupon failed security checks. Redemption has been blocked.
              </p>
            </div>

            {/* Error detail */}
            <div className="bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/50 p-4 rounded-xl max-w-sm w-full text-xs text-rose-700 dark:text-rose-400 font-semibold leading-relaxed">
              {errorMessage}
            </div>

            <div className="flex items-center gap-2 text-xxs text-slate-400 font-semibold max-w-xs">
              <AlertTriangle className="h-3.5 w-3.5 text-slate-450 shrink-0" />
              <span>
                Any failed redemption attempt creates an automated alert in the admin audit history logs.
              </span>
            </div>

            <button
              onClick={resetScanner}
              className="px-6 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold text-sm hover:bg-slate-50 dark:hover:bg-slate-850 transition-all flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" /> Go Back / Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
