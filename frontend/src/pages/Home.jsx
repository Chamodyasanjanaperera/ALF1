import React, { useEffect, useState, useContext, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import styles from './Home.module.css';
import Navbar from '../Components/Navbar';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
    const { isLoggedIn, role, userId } = useContext(AuthContext);
    const navigate = useNavigate();
    const [testimonials, setTestimonials] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [programsLoading, setProgramsLoading] = useState(true);
    const formRef = useRef(null);

    // ── FORM STATE ──
    const [formData, setFormData] = useState({
        full_name: '',
        whatsapp_number: '',
        program_choice: '',
        fitness_goal: ''
    });
    const [errors, setErrors] = useState({});
    const [submitStatus, setSubmitStatus] = useState(null); // null | 'success' | 'error'

    useEffect(() => {
        if (isLoggedIn) {
            if (role === 'admin') {
                navigate('/alpha-admin');
            } else if (userId) {
                navigate(`/dashboard/${userId}`);
            }
        }
    }, [isLoggedIn, role, userId, navigate]);

    useEffect(() => {
        fetch('/api/feedback/featured')
            .then(res => res.json())
            .then(data => { if (Array.isArray(data)) setTestimonials(data); })
            .catch(err => console.error("Feedback DB Offline", err));
    }, []);

    // ── FETCH LIVE COACHING PROTOCOLS FROM PROTOCOL MANAGER ──
    useEffect(() => {
        fetch('http://localhost:3000/api/coaching')
            .then(res => res.json())
            .then(data => {
                if (Array.isArray(data)) setPrograms(data);
            })
            .catch(err => console.error('Protocol Manager Offline:', err))
            .finally(() => setProgramsLoading(false));
    }, []);

    // ── ENROLL CLICK: populate program field & scroll to form ──
    const handleEnroll = (programName) => {
        setFormData(prev => ({ ...prev, program_choice: programName }));
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    // ── VALIDATION: TC_05 – TC_09 ──
    const validate = () => {
        const newErrors = {};

        // TC_06: Name — letters and spaces only
        if (!formData.full_name.trim()) {
            newErrors.full_name = 'Name is required.';
        } else if (!/^[a-zA-Z\s]+$/.test(formData.full_name.trim())) {
            newErrors.full_name = 'TC_06: Name must contain only letters.';
        }

        // TC_05 & TC_08: WhatsApp — exactly 10 digits, no letters
        if (!formData.whatsapp_number.trim()) {
            newErrors.whatsapp_number = 'WhatsApp number is required.';
        } else if (!/^\d{10}$/.test(formData.whatsapp_number.trim())) {
            newErrors.whatsapp_number = 'TC_05/TC_08: Must be exactly 10 digits, numbers only.';
        }

        // Program choice
        if (!formData.program_choice.trim()) {
            newErrors.program_choice = 'Please select a program target.';
        }

        // TC_09: Goals — minimum 10 characters
        if (!formData.fitness_goal.trim()) {
            newErrors.fitness_goal = 'Fitness goal is required.';
        } else if (formData.fitness_goal.trim().length < 10) {
            newErrors.fitness_goal = 'TC_09: Goal must be at least 10 characters.';
        }

        return newErrors;
    };

    // ── SUBMIT HANDLER ──
    const handleApply = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});
        setSubmitStatus(null);

        try {
            const response = await fetch('http://localhost:3000/api/apply/coaching', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setSubmitStatus('success');
                setFormData({ full_name: '', whatsapp_number: '', program_choice: '', fitness_goal: '' });
            } else {
                setSubmitStatus('error');
            }
        } catch (err) {
            console.error('Lead submission failed:', err);
            setSubmitStatus('error');
        }
    };

    return (
        <div className={styles.homeContainer}>
            <Navbar />

            {/* 01. HERO SECTION */}
            <section className={styles.heroSection}>
                <div className={styles.heroBackground}>
                    <img src="/hero.jpg" alt="Fitness Training" className={styles.heroImage} />
                    <div className={styles.heroOverlay}></div>
                </div>

                <div className={styles.heroContent}>
                    <h1 className={styles.heroHeadline}>
                        ALPHA LEE<br />
                        <span>FITNESS</span>
                    </h1>
                    <p className={styles.heroSubtext}>
                        The ultimate hybrid training system. We combine elite-level coaching with
                        proprietary AI protocols to unlock your biological potential.
                    </p>
                    <div className={styles.ctaGroup}>
                        {isLoggedIn ? (
                            <Link
                                to={role === 'admin' ? '/alpha-admin' : '/locker'}
                                className={styles.primaryButton}
                            >
                                GO_TO_LOCKER
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className={styles.primaryButton}>LOGIN_ACCESS</Link>
                                <Link to="/register" className={styles.secondaryButton}>CREATE_ACCOUNT</Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* 02. FITNESS INTRO */}
            <section className={styles.sectionPadding}>
                <span className={styles.sectionLabel}>CORE PHILOSOPHY</span>
                <h2 className={styles.sectionTitle}>WHERE SCIENCE MEETS <span style={{ color: '#ff5540' }}>HYPERTROPHY</span>.</h2>
                <div className={styles.trainingGrid}>
                    <div className={styles.featureCard}>
                        <span className={styles.cardIcon}>01</span>
                        <h3 className={styles.cardTitle}>ADAPTIVE PROTOCOLS</h3>
                        <p className={styles.cardText}>
                            Training plans that learn from your recovery. If your bio-feedback shows high fatigue,
                            the system scales back. If you're peaking, it pushes for a new PR.
                        </p>
                    </div>
                    <div className={styles.featureCard}>
                        <span className={styles.cardIcon}>02</span>
                        <h3 className={styles.cardTitle}>BIO-FEEDBACK LOOPS</h3>
                        <p className={styles.cardText}>
                            Integrate your sleep, stress, and nutrition data to create a 360-degree
                            view of your performance capabilities every single day.
                        </p>
                    </div>
                    <div className={styles.featureCard}>
                        <span className={styles.cardIcon}>03</span>
                        <h3 className={styles.cardTitle}>EVIDENCE BASED</h3>
                        <p className={styles.cardText}>
                            No fluff. No influencers. Just raw data and proven exercise mechanics
                            designed for maximum muscle recruitment and skeletal safety.
                        </p>
                    </div>
                </div>
            </section>

            {/* 03. AI COACH HIGHLIGHT */}
            <section className={`${styles.sectionPadding} ${styles.aiSection}`}>
                <div className={styles.aiImageContainer}>
                    <img src="/herobanner 2.jpg" alt="AI Coaching" className={styles.aiImage} />
                </div>
                <div className={styles.aiTextContent}>
                    <span className={styles.sectionLabel}>TECHNOLOGY</span>
                    <h2 className={styles.sectionTitle}>THE <span className={styles.aiHighlight}>AI COACH</span> EXPERIENCE.</h2>
                    <p className={styles.heroSubtext} style={{ textAlign: 'left', margin: '0 0 30px 0' }}>
                        Our AI engine processes thousands of data points to generate your "Optimal Training Window."
                        It predicts plateau patterns before they happen, ensuring you never stop progressing.
                    </p>
                    <Link
                        to={isLoggedIn ? (role === 'admin' ? '/alpha-admin' : `/dashboard/${userId}`) : "/register"}
                        className={styles.primaryButton}
                    >
                        {isLoggedIn ? 'VIEW_PROTOCOLS' : 'UNLEASH_POTENTIAL'}
                    </Link>
                </div>
            </section>

            {/* 04. TRANSFORMATIONS (TRANSITIONS) */}
            <section className={styles.sectionPadding}>
                <span className={styles.sectionLabel}>THE EVIDENCE</span>
                <h2 className={styles.sectionTitle}>PHYSICAL <span style={{ color: '#ff5540' }}>TRANSITIONS</span>.</h2>
                <div className={styles.transformationGrid}>
                    {['r1.jpg', 'r2.jpg', 'r3.jpg'].map((img, idx) => (
                        <div key={idx} className={styles.transformCard}>
                            <img src={`/${img}`} alt={`Transformation ${idx}`} className={styles.transformImg} />
                            <div className={styles.transformLabel}>PROTOCOL_PHASE_0{idx + 1}</div>
                        </div>
                    ))}
                </div>
            </section>

            {/* 05. TESTIMONIALS */}
            <section className={styles.sectionPadding} style={{ backgroundColor: '#050505' }}>
                <span className={styles.sectionLabel}>COMMUNITY FEEDBACK</span>
                <h2 className={styles.sectionTitle}>USER <span style={{ color: '#ff5540' }}>VERIFICATION</span>.</h2>
                <div className={styles.testimonialsGrid}>
                    {testimonials.length > 0 ? (
                        testimonials.map((f, idx) => (
                            <div key={idx} className={styles.testimonialCard}>
                                <p className={styles.testimonialText}>"{f.comment}"</p>
                                <div className={styles.testimonialUser}>
                                    <span className={styles.userName}>{f.userId?.firstName} {f.userId?.lastName}</span>
                                    <span className={styles.stars}>{"★".repeat(f.rating)}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div style={{ color: '#444' }}>Gathering system data...</div>
                    )}
                </div>
            </section>

            {/* 06. PROGRAM SELECTION + ENROLL — DYNAMIC FROM PROTOCOL MANAGER */}
            <section className={styles.sectionPadding} style={{ backgroundColor: '#080808' }}>
                <span className={styles.sectionLabel}>INITIATION PATHWAYS</span>
                <h2 className={styles.sectionTitle}>SELECT YOUR <span style={{ color: '#ff5540' }}>PROTOCOL</span>.</h2>

                {programsLoading ? (
                    <div className={styles.loadingState}>LOADING PROTOCOLS...</div>
                ) : programs.length === 0 ? (
                    <div className={styles.loadingState}>NO ACTIVE PROTOCOLS. CHECK BACK SOON.</div>
                ) : (
                    <div className={styles.programGrid}>
                        {programs.map((pkg) => (
                            <div key={pkg._id} className={styles.programCard}>
                                {/* TIER BADGE */}
                                <span className={styles.tierBadge}>{pkg.tier}</span>

                                {/* PACKAGE TITLE */}
                                <h3 className={styles.programTitle}>{pkg.title}</h3>

                                {/* SUBTITLE */}
                                {pkg.subtitle && (
                                    <p className={styles.programSubtitle}>{pkg.subtitle}</p>
                                )}

                                {/* PRICE */}
                                <div className={styles.priceTag}>
                                    <span className={styles.priceCurrency}>Rs.</span>
                                    <span className={styles.priceAmount}>{pkg.price.toLocaleString()}</span>
                                    <span className={styles.pricePeriod}>/mo</span>
                                </div>

                                {/* FEATURES LIST */}
                                <ul className={styles.featureList}>
                                    {pkg.features.map((feat, i) => (
                                        <li key={i} className={styles.featureItem}>
                                            <span className={styles.featureTick}>✓</span>
                                            {feat}
                                        </li>
                                    ))}
                                </ul>

                                {/* ENROLL BUTTON */}
                                <button
                                    id={`enroll-btn-${pkg._id}`}
                                    className={styles.enrollButton}
                                    onClick={() => handleEnroll(pkg.title)}
                                >
                                    ENROLL →
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* 07. ALPHA PROTOCOL INITIATION FORM */}
            <section id="apply-form" ref={formRef} className={`${styles.sectionPadding} ${styles.applySection}`}>
                <div className={styles.applyFormWrapper}>
                    <span className={styles.sectionLabel}>STRATEGIC INTAKE</span>
                    <h2 className={styles.sectionTitle}>ALPHA PROTOCOL <span style={{ color: '#ff5540' }}>INITIATION</span>.</h2>
                    <p className={styles.heroSubtext} style={{ textAlign: 'left', margin: '0 0 50px 0' }}>
                        Submit your operational profile. Our coaching team will contact you within 24 hours to begin your onboarding sequence.
                    </p>

                    {submitStatus === 'success' && (
                        <div className={styles.successBanner}>
                            ✅ PROTOCOL INITIATED. A coach will contact you within 24 hours.
                        </div>
                    )}
                    {submitStatus === 'error' && (
                        <div className={styles.errorBanner}>
                            ⚠ SYSTEM ERROR. Check your connection and try again.
                        </div>
                    )}

                    <form onSubmit={handleApply} className={styles.applyForm} noValidate>
                        {/* FULL NAME */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.fieldLabel} htmlFor="full_name">FULL NAME</label>
                            <input
                                id="full_name"
                                type="text"
                                className={`${styles.fieldInput} ${errors.full_name ? styles.fieldError : ''}`}
                                placeholder="e.g. John Silva"
                                value={formData.full_name}
                                onChange={e => setFormData(p => ({ ...p, full_name: e.target.value }))}
                            />
                            {errors.full_name && <span className={styles.errorMsg}>{errors.full_name}</span>}
                        </div>

                        {/* WHATSAPP NUMBER */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.fieldLabel} htmlFor="whatsapp_number">WHATSAPP NUMBER</label>
                            <input
                                id="whatsapp_number"
                                type="text"
                                className={`${styles.fieldInput} ${errors.whatsapp_number ? styles.fieldError : ''}`}
                                placeholder="10 digits, e.g. 0771234567"
                                value={formData.whatsapp_number}
                                onChange={e => setFormData(p => ({ ...p, whatsapp_number: e.target.value }))}
                            />
                            {errors.whatsapp_number && <span className={styles.errorMsg}>{errors.whatsapp_number}</span>}
                        </div>

                        {/* TARGET PROGRAM */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.fieldLabel} htmlFor="program_choice">TARGET PROGRAM</label>
                            <input
                                id="program_choice"
                                type="text"
                                className={`${styles.fieldInput} ${errors.program_choice ? styles.fieldError : ''}`}
                                placeholder="Click ENROLL above or type manually"
                                value={formData.program_choice}
                                onChange={e => setFormData(p => ({ ...p, program_choice: e.target.value }))}
                            />
                            {errors.program_choice && <span className={styles.errorMsg}>{errors.program_choice}</span>}
                        </div>

                        {/* FITNESS GOAL */}
                        <div className={styles.fieldGroup}>
                            <label className={styles.fieldLabel} htmlFor="fitness_goal">FITNESS GOAL</label>
                            <textarea
                                id="fitness_goal"
                                rows={4}
                                className={`${styles.fieldInput} ${styles.fieldTextarea} ${errors.fitness_goal ? styles.fieldError : ''}`}
                                placeholder="Describe your goal in at least 10 characters..."
                                value={formData.fitness_goal}
                                onChange={e => setFormData(p => ({ ...p, fitness_goal: e.target.value }))}
                            />
                            {errors.fitness_goal && <span className={styles.errorMsg}>{errors.fitness_goal}</span>}
                        </div>

                        <button id="submit-apply-btn" type="submit" className={styles.submitButton}>
                            INITIATE PROTOCOL →
                        </button>
                    </form>
                </div>
            </section>

            {/* FINAL CTA */}
            <section className={styles.sectionPadding} style={{ textAlign: 'center', borderTop: '1px solid var(--border)' }}>
                <h2 className={styles.heroHeadline}>READY TO <br /><span>EVOLVE?</span></h2>
                <div className={styles.ctaGroup} style={{ marginTop: '50px' }}>
                    <Link
                        to={isLoggedIn ? (role === 'admin' ? '/alpha-admin' : `/dashboard/${userId}`) : "/register"}
                        className={styles.primaryButton}
                    >
                        {isLoggedIn ? 'RESUME_EVOLUTION' : 'START TRANSFORMATION'}
                    </Link>
                </div>
            </section>

            {/* FOOTER */}
            <footer className={styles.footer}>

                <div className={styles.footerBottom}>
                    <p>&copy; 2026 ALPHA LEE FITNESS. ALL RIGHTS RESERVED.</p>
                    <div style={{ display: 'flex', gap: '30px' }}>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
