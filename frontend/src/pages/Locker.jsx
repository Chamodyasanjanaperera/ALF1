import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import styles from './Locker.module.css';

const Locker = () => {
    const navigate = useNavigate();
    const [lockerData, setLockerData] = useState([]);
    const [rejectedPayments, setRejectedPayments] = useState([]);
    const [pendingPayments, setPendingPayments] = useState([]);
    const [hasChefAccess, setHasChefAccess] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchAllData = async () => {
            try {
                // Fetch unlocked programs (Locker)
                const lockerRes = await fetch('/api/users/locker', { 
                    headers: { 'Authorization': `Bearer ${token}` } 
                });
                
                if (!lockerRes.ok) throw new Error("Auth Failed");
                
                const lockerJson = await lockerRes.json();
                setLockerData(lockerJson);

                // Fetch payment history (for rejected & pending statuses)
                const payRes = await fetch('/api/payments/my-payments', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (payRes.ok) {
                    const payments = await payRes.json();
                    setRejectedPayments(payments.filter(p => p.status === 'rejected'));
                    setPendingPayments(payments.filter(p => p.status === 'pending'));
                }

                // Fetch Chef Access
                const chefRes = await fetch('/api/chef/access', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (chefRes.ok) {
                    const chefData = await chefRes.json();
                    setHasChefAccess(chefData.hasAccess);
                }

            } catch (err) {
                console.error(err);
                navigate('/login');
            } finally {
                setIsLoading(false);
            }
        };

        fetchAllData();
    }, [navigate]);

    return (
        <div className={styles.container}>
            <Navbar />
            <div className={styles.wrapper}>
                <h1 className={styles.headerTitle}>MY LOCKER</h1>
                <div className={styles.headerSubtitle}>SECURE PROTOCOL VAULT</div>

                {isLoading ? (
                    <div style={{color: '#ff5540', fontWeight: 900, textAlign: 'center', marginTop: '100px'}}>DECRYPTING...</div>
                ) : (
                    <>
                        {/* ── REJECTED PAYMENT ALERTS ── */}
                        {rejectedPayments.length > 0 && (
                            <div className={styles.alertSection}>
                                {rejectedPayments.map((p) => (
                                    <div key={p._id} className={styles.rejectionBanner}>
                                        <div className={styles.rejectionIcon}>⚠</div>
                                        <div className={styles.rejectionContent}>
                                            <div className={styles.rejectionTitle}>PAYMENT REJECTED</div>
                                            <div className={styles.rejectionText}>
                                                Your payment slip for <strong>{p.programId?.title || 'a program'}</strong> was not verified. 
                                                Please check your bank slip and re-submit.
                                            </div>
                                        </div>
                                        <Link 
                                            to={`/programs/${p.programId?._id || p.programId}`} 
                                            className={styles.retryBtn}
                                        >
                                            TRY AGAIN →
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* ── PENDING PAYMENT NOTICES ── */}
                        {pendingPayments.length > 0 && (
                            <div className={styles.alertSection}>
                                {pendingPayments.map((p) => (
                                    <div key={p._id} className={styles.pendingBanner}>
                                        <div className={styles.pendingIcon}>⏳</div>
                                        <div className={styles.rejectionContent}>
                                            <div className={styles.pendingTitle}>PAYMENT UNDER REVIEW</div>
                                            <div className={styles.rejectionText}>
                                                Your slip for <strong>{p.programId?.title || 'a program'}</strong> is being verified by our team. 
                                                This usually takes up to 24 hours.
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* ── UNLOCKED PROGRAMS ── */}
                        <div style={{ marginTop: '50px' }}>
                            <h2 style={{ color: '#ff5540', borderBottom: '1px solid #333', paddingBottom: '10px', fontSize: '1.2rem', textTransform: 'uppercase' }}>Claimed Protocols</h2>
                            <div className={styles.grid}>
                                {lockerData.length > 0 ? (
                                    lockerData.map((prog, idx) => (
                                        <div key={idx} className={styles.card}>
                                            <img src={prog.imageUrl || '/hero.jpg'} alt={prog.title} className={styles.cardImage} />
                                            <div className={styles.cardBody}>
                                                <h3 className={styles.programTitle}>{prog.title}</h3>
                                                <div className={styles.programTag}>{prog.shortTagline || "Active Phase Execution"}</div>
                                                <button 
                                                    className={styles.resumeBtn}
                                                    onClick={() => navigate(`/dashboard/${prog._id}`)}
                                                >
                                                    RESUME TRAINING
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div style={{color: '#444', gridColumn: '1 / -1', textAlign: 'center', padding: '30px', fontStyle: 'italic'}}>
                                        {rejectedPayments.length > 0 || pendingPayments.length > 0 
                                            ? 'No unlocked protocols yet. Resolve your payments above to access training.'
                                            : 'Once you verify an access vector, your protocol will be tracked here.'}
                                    </div>
                                )}
                                {/* ALWAYS SHOW CHEF BOOK TILE */}
                                <div className={styles.card} style={{ border: hasChefAccess ? '1px solid #ff5540' : '1px solid #333', opacity: hasChefAccess ? 1 : 0.8 }}>
                                    <div className={styles.cardImage} style={{ background: hasChefAccess ? 'linear-gradient(to bottom, rgba(255,85,64,0.5), #0a0a0a)' : 'linear-gradient(to bottom, rgba(50,50,50,0.5), #0a0a0a)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '40px' }}>
                                        {hasChefAccess ? '👨‍🍳' : '🔒'}
                                    </div>
                                    <div className={styles.cardBody}>
                                        <h3 className={styles.programTitle}>ALF Chef Book</h3>
                                        <div className={styles.programTag}>
                                            {hasChefAccess ? 'Culinary Protocols Unlocked' : <span style={{color: '#ff5540'}}>Locked - Elite Access Required</span>}
                                        </div>
                                        <button 
                                            className={styles.resumeBtn}
                                            style={{ background: hasChefAccess ? '#ff5540' : 'transparent', color: hasChefAccess ? '#fff' : '#ff5540', border: hasChefAccess ? 'none' : '1px solid #ff5540' }}
                                            onClick={() => navigate(`/chef-book`)}
                                        >
                                            {hasChefAccess ? 'OPEN CHEF BOOK' : 'UNLOCK ACCESS'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Locker;
