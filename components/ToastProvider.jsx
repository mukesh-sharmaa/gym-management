'use client';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export default function ToastProvider() {
  return (
    <>
      <style>{`
        .Toastify__toast-container {
          padding: 0;
          width: auto;
          min-width: 300px;
          max-width: 380px;
        }
        .Toastify__toast {
          background: #0f0f18 !important;
          border: 1px solid rgba(255,255,255,0.08) !important;
          border-radius: 12px !important;
          padding: 12px 16px !important;
          box-shadow: 0 8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.04) !important;
          font-family: inherit !important;
          min-height: unset !important;
          backdrop-filter: blur(12px);
        }
        .Toastify__toast-body {
          padding: 0 !important;
          margin: 0 !important;
          font-size: 13px !important;
          font-weight: 500 !important;
          line-height: 1.5 !important;
          gap: 10px !important;
          align-items: center !important;
        }
        .Toastify__toast--success {
          border-color: rgba(52,211,153,0.2) !important;
        }
        .Toastify__toast--success .Toastify__toast-body {
          color: #d1fae5 !important;
        }
        .Toastify__toast--error {
          border-color: rgba(248,113,113,0.2) !important;
        }
        .Toastify__toast--error .Toastify__toast-body {
          color: #fee2e2 !important;
        }
        .Toastify__toast--warning {
          border-color: rgba(251,191,36,0.2) !important;
        }
        .Toastify__toast--warning .Toastify__toast-body {
          color: #fef3c7 !important;
        }
        .Toastify__toast--info {
          border-color: rgba(139,92,246,0.25) !important;
        }
        .Toastify__toast--info .Toastify__toast-body {
          color: #ede9fe !important;
        }
        .Toastify__progress-bar {
          height: 2px !important;
          border-radius: 0 0 12px 12px !important;
        }
        .Toastify__progress-bar--success {
          background: #34d399 !important;
        }
        .Toastify__progress-bar--error {
          background: #f87171 !important;
        }
        .Toastify__progress-bar--warning {
          background: #fbbf24 !important;
        }
        .Toastify__progress-bar--info {
          background: #8b5cf6 !important;
        }
        .Toastify__close-button {
          color: rgba(255,255,255,0.3) !important;
          opacity: 1 !important;
          align-self: center !important;
        }
        .Toastify__close-button:hover {
          color: rgba(255,255,255,0.7) !important;
        }
        .Toastify__toast-icon svg {
          width: 16px !important;
          height: 16px !important;
        }
        .Toastify__toast--success .Toastify__toast-icon svg {
          fill: #34d399 !important;
        }
        .Toastify__toast--error .Toastify__toast-icon svg {
          fill: #f87171 !important;
        }
        .Toastify__toast--warning .Toastify__toast-icon svg {
          fill: #fbbf24 !important;
        }
        .Toastify__toast--info .Toastify__toast-icon svg {
          fill: #8b5cf6 !important;
        }
      `}</style>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        closeOnClick
        pauseOnHover
        theme="dark"
      />
    </>
  );
}
