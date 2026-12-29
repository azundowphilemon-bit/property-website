"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import styles from './contact.module.css';
import { API_URL as API } from '@/lib/api';

export default function ContactUs() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    message: '',
  });
  
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });
  
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setCurrentUser(parsed);
        setFormData(prev => ({
          ...prev,
          name: parsed.full_name || '',
          email: parsed.email || '',
          mobile: parsed.mobile || '',
        }));
      } catch (e) {
        console.error("Failed to parse user data", e);
      }
    }
    setLoadingAuth(false);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg({ type: '', text: '' });

    try {
      const res = await fetch(`${API}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setStatusMsg({ 
          type: 'success', 
          text: 'Inquiry securely submitted! Rentmaaland Bolga Administration has received your request and logged it to our monitoring system. An email copy has been dispatched.' 
        });
        setFormData(prev => ({
          ...prev,
          message: ''
        }));
      } else {
        const errData = await res.json();
        setStatusMsg({ 
          type: 'error', 
          text: errData.detail || 'Failed to submit inquiry. Please verify your connection.' 
        });
      }
    } catch {
      setStatusMsg({ 
        type: 'error', 
        text: 'Network error. Is the backend server running?' 
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className={styles.main}>
        {/* Header Block */}
        <section className={`${styles.header} animate-fade-in`}>
          <span className={styles.badge}>RENTMAALAND BOLGA DESK • UPPER EAST &amp; NORTH EAST</span>
          <h1 className={styles.title}>
            Contact <span className="gradient-text">Rentmaaland Bolga</span>
          </h1>
          <p className={styles.subtitle}>
            In compliance with our escrow protection model, all inquiries for Upper East and North East listings are securely funneled and coordinated by Rentmaaland Bolga Administration.
          </p>
        </section>

        {/* Content Layout */}
        <section className={styles.contentGrid}>
          {/* Glass Form Card */}
          <div className={`${styles.formCard} glass animate-fade-in`}>
            {loadingAuth ? (
              <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0' }}>
                <p style={{ color: 'var(--text-secondary)' }}>Verifying secure session...</p>
              </div>
            ) : !currentUser ? (
              <div className={styles.restrictedContainer}>
                <div className={styles.lockIconContainer}>
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                </div>
                <h3>Access Restricted to Members</h3>
                <p className={styles.restrictedText}>
                  In compliance with our escrow protection model, you must be logged in to submit a secure inquiry to Rentmaaland Bolga.
                </p>
                <div className={styles.authButtons}>
                  <Link href="/login" className="btn-primary" style={{ display: 'inline-block', width: '100%', maxWidth: '240px', textAlign: 'center', marginBottom: '4px' }}>
                    Login to Account
                  </Link>
                  <Link href="/register" className="btn-secondary" style={{ display: 'inline-block', width: '100%', maxWidth: '240px', textAlign: 'center' }}>
                    Register / Sign Up
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <h2>Secure Inquiry Form</h2>
                <p className={styles.formSub}>Your submission will be instantly logged in our corporate ledger and reviewed by the CEO Board.</p>
                
                {statusMsg.text && (
                  <div className={`${styles.alert} ${statusMsg.type === 'success' ? styles.alertSuccess : styles.alertError}`}>
                    {statusMsg.type === 'success' ? '✓ ' : '⚠ '}
                    {statusMsg.text}
                  </div>
                )}

                <form onSubmit={handleSubmit} className={styles.form}>
                  <div className={styles.formGroup}>
                    <label htmlFor="name">Full Name *</label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      className="input-field"
                      placeholder="Enter your full name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="email">Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      className="input-field"
                      placeholder="Enter your email address"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className={styles.formGroup}>
                    <label htmlFor="mobile">Mobile Number *</label>
                    <input
                      type="tel"
                      id="mobile"
                      name="mobile"
                      className="input-field"
                      placeholder="e.g. +233 24 000 0000"
                      value={formData.mobile}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                    <label htmlFor="message">Detailed Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      className="input-field"
                      style={{ minHeight: '140px', resize: 'vertical' }}
                      placeholder="State your property request, listing intention, or corporate inquiry..."
                      value={formData.message}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <button type="submit" className={`${styles.submitBtn} btn-primary`} disabled={submitting}>
                    {submitting ? 'Submitting Ledger Record...' : 'Submit Secure Inquiry'}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Platform Security Information Card */}
          <div className={`${styles.infoCard} glass animate-fade-in`}>
            <div className={styles.securityIcon}>🔐</div>
            <h3>Why is contact mediated?</h3>
            <p>
              By ensuring all communications flow through Rentmaaland Bolga Admin, we protect buyers and tenants from predatory solicitation and sellers from unverified accounts.
            </p>
            
            <div className={styles.infoDivider}></div>

            <div className={styles.infoDetails}>
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>CORPORATE CORRESPONDENCE</div>
                <div className={styles.infoValue}>falibari@yahoo.com</div>
              </div>
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>OFFICE &amp; SERVICE AREA</div>
                <div className={styles.infoValue}>Bolgatanga, Upper East &amp; North East Regions, Ghana</div>
              </div>
              <div className={styles.infoItem}>
                <div className={styles.infoLabel}>OFFICIAL LEDGER MONITORING</div>
                <div className={styles.infoValue}>Active (Google Sheets Webhook Sync)</div>
              </div>
            </div>

            <div className={styles.securitySeal}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={styles.sealIcon}>
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              <span>100% Escrow Mediated Gateway</span>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
