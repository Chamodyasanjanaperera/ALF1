import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../Components/Navbar';
import { uploadFile } from '../utils/mediaUpload';
import './ChefBook.css';

const ChefBook = () => {
    const navigate = useNavigate();
    const [recipes, setRecipes] = useState([]);
    const [hasAccess, setHasAccess] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [chefBookPrice, setChefBookPrice] = useState(20);
    
    // Payment Form State
    const [receiptFile, setReceiptFile] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [paymentStatusMessage, setPaymentStatusMessage] = useState('');
    const [showPaymentModal, setShowPaymentModal] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        const fetchData = async () => {
            try {
                // Fetch Access
                const accessRes = await fetch('/api/chef/access', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (accessRes.ok) {
                    const accessData = await accessRes.json();
                    setHasAccess(accessData.hasAccess);
                }

                // Fetch Recipes
                const recipesRes = await fetch('/api/chef/recipes');
                if (recipesRes.ok) {
                    setRecipes(await recipesRes.json());
                }

                // Fetch Settings
                const settingsRes = await fetch('/api/chef/settings');
                if (settingsRes.ok) {
                    const settingsData = await settingsRes.json();
                    setChefBookPrice(settingsData.chefBookPrice);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [navigate]);

    const handlePurchase = async (e) => {
        e.preventDefault();
        if (!receiptFile) return alert("Please select a receipt image.");
        
        setIsUploading(true);
        setPaymentStatusMessage('');

        try {
            const receiptUrl = await uploadFile(receiptFile);
            const token = localStorage.getItem('token');

            const res = await fetch('/api/chef/payments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ receiptUrl, amount: chefBookPrice })
            });

            const data = await res.json();
            if (res.ok) {
                setPaymentStatusMessage("Slip uploaded! Awaiting Admin Approval.");
                setReceiptFile(null);
            } else {
                setPaymentStatusMessage(data.error || "Failed to submit payment.");
            }
        } catch (err) {
            console.error(err);
            setPaymentStatusMessage("An error occurred during upload.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="chef-book-container">
            <Navbar />
            <div className="chef-book-content">
                <header className="chef-header">
                    <h1>ALF CHEF BOOK</h1>
                    <p>Exclusive Culinary Protocols for Elite Performance</p>
                </header>

                {!hasAccess ? (
                    <div className="premium-landing">
                        <div className="image-strip">
                            <img src="/src/assets/food_protein_balls.png" alt="Protein Balls" />
                            <img src="/src/assets/food_smoothies.png" alt="Smoothies" />
                            <img src="/src/assets/food_sandwich.png" alt="Sandwich" />
                            <img src="/src/assets/food_bowl.png" alt="Rice Bowl" />
                        </div>
                        <div className="promo-content">
                            <h2>What's The ALF Recipe Book?</h2>
                            <p>Providing over 40 different expertly crafted recipes, made from commonly found ingredients to aid in your health and fitness journey, this book not only puts an end to bland eating, it also makes your health and fitness journey that much more enjoyable.</p>
                            <p>Alpha Lee Fitness with nearly a decade of coaching experience brings to you its very own recipe book to help you reach your fitness goals!</p>
                            
                            <div className="price-display">
                                Rs. {chefBookPrice}
                            </div>
                            
                            <button className="buy-btn" onClick={() => setShowPaymentModal(true)}>BUY E-BOOK</button>
                        </div>

                        {showPaymentModal && (
                            <div className="payment-modal-overlay">
                                <div className="payment-modal">
                                    <button className="close-btn" onClick={() => setShowPaymentModal(false)}>×</button>
                                    <h3>UNLOCK THE CHEF BOOK</h3>
                                    <p>Upload your payment slip to gain lifetime access.</p>
                                    <form onSubmit={handlePurchase} className="purchase-form">
                                        <input type="file" accept="image/*" onChange={e => setReceiptFile(e.target.files[0])} />
                                        <button type="submit" disabled={isUploading || !receiptFile}>
                                            {isUploading ? 'UPLOADING...' : 'SUBMIT PAYMENT SLIP'}
                                        </button>
                                    </form>
                                    {paymentStatusMessage && <div className="payment-msg">{paymentStatusMessage}</div>}
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="recipe-grid">
                        {isLoading ? (
                            <div className="loading">LOADING RECIPES...</div>
                        ) : (
                            recipes.map(recipe => (
                                <div key={recipe._id} className={`recipe-card ${!hasAccess ? 'locked' : ''}`}>
                                <div className="recipe-img-container">
                                    <img src={recipe.imageUrl} alt={recipe.title} className="recipe-img" />
                                    {!hasAccess && (
                                        <div className="glassmorphism-lock">
                                            <span className="lock-icon">🔒</span>
                                            <span className="lock-text">LOCKED</span>
                                        </div>
                                    )}
                                </div>
                                <div className="recipe-info">
                                    <h3>{recipe.title}</h3>
                                    <div className="macros">
                                        <span>🔥 {recipe.calories} kcal</span>
                                        <span>🥩 {recipe.protein}g</span>
                                        <span>🍚 {recipe.carbs}g</span>
                                    </div>
                                    {hasAccess && (
                                        <div className="recipe-details">
                                            <h4>Ingredients:</h4>
                                            <ul>
                                                {recipe.ingredients.map((ing, idx) => <li key={idx}>{ing}</li>)}
                                            </ul>
                                            <h4>Instructions:</h4>
                                            <ol>
                                                {recipe.instructions.map((inst, idx) => <li key={idx}>{inst}</li>)}
                                            </ol>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChefBook;
