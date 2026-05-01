import React, { useState, useEffect } from 'react';
import { uploadFile } from '../../utils/mediaUpload';
import './AdminChefHub.css'; // I will create a simple CSS file for this or use inline styles, but a CSS file is better for modern table view. Let's create one.

const AdminChefHub = () => {
    const [recipes, setRecipes] = useState([]);
    const [payments, setPayments] = useState([]);
    const [activeTab, setActiveTab] = useState('recipes'); // 'recipes' or 'payments'

    // Global Settings State
    const [chefBookPrice, setChefBookPrice] = useState(20);
    const [isUpdatingSettings, setIsUpdatingSettings] = useState(false);

    // Recipe Form State
    const [editingRecipeId, setEditingRecipeId] = useState(null);
    const [existingImageUrl, setExistingImageUrl] = useState('');
    const [title, setTitle] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [ingredients, setIngredients] = useState('');
    const [instructions, setInstructions] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [calories, setCalories] = useState('');
    const [protein, setProtein] = useState('');
    const [carbs, setCarbs] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const getAuthHeaders = () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    });

    useEffect(() => {
        fetchRecipes();
        fetchPayments();
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const res = await fetch('/api/chef/settings');
            if (res.ok) {
                const data = await res.json();
                setChefBookPrice(data.chefBookPrice);
            }
        } catch (err) { console.error(err); }
    };

    const fetchRecipes = async () => {
        try {
            const res = await fetch('/api/chef/recipes');
            if (res.ok) setRecipes(await res.json());
        } catch (err) { console.error(err); }
    };

    const fetchPayments = async () => {
        try {
            const res = await fetch('/api/chef/payments', { headers: getAuthHeaders() });
            if (res.ok) setPayments(await res.json());
        } catch (err) { console.error(err); }
    };

    const handleRecipeSubmit = async (e) => {
        e.preventDefault();
        setIsUploading(true);
        try {
            let imageUrl = existingImageUrl;
            if (imageFile) {
                imageUrl = await uploadFile(imageFile);
            }

            const payload = {
                title,
                imageUrl,
                ingredients: ingredients.split('\n').filter(i => i.trim()),
                instructions: instructions.split('\n').filter(i => i.trim()),
                videoUrl,
                calories: Number(calories),
                protein: Number(protein),
                carbs: Number(carbs)
            };

            const url = editingRecipeId ? `/api/chef/recipes/${editingRecipeId}` : '/api/chef/recipes';
            const method = editingRecipeId ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: getAuthHeaders(),
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                alert(`Recipe ${editingRecipeId ? 'updated' : 'created'} successfully!`);
                fetchRecipes();
                handleCancelEdit();
            } else {
                const data = await res.json();
                alert(data.error || 'Failed to save recipe');
            }
        } catch (err) {
            console.error(err);
            alert('An error occurred during save.');
        } finally {
            setIsUploading(false);
        }
    };

    const handleEditClick = (recipe) => {
        setEditingRecipeId(recipe._id);
        setTitle(recipe.title);
        setIngredients(recipe.ingredients.join('\n'));
        setInstructions(recipe.instructions.join('\n'));
        setVideoUrl(recipe.videoUrl || '');
        setCalories(recipe.calories);
        setProtein(recipe.protein);
        setCarbs(recipe.carbs);
        setExistingImageUrl(recipe.imageUrl);
        setImageFile(null);
        window.scrollTo(0, 0);
    };

    const handleCancelEdit = () => {
        setEditingRecipeId(null);
        setTitle(''); setImageFile(null); setIngredients(''); setInstructions('');
        setVideoUrl(''); setCalories(''); setProtein(''); setCarbs('');
        setExistingImageUrl('');
    };

    const handleSettingsSubmit = async (e) => {
        e.preventDefault();
        setIsUpdatingSettings(true);
        try {
            const res = await fetch('/api/chef/settings', {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ chefBookPrice: Number(chefBookPrice) })
            });
            if (res.ok) alert('Settings updated successfully!');
            else alert('Failed to update settings');
        } catch (err) { console.error(err); } finally { setIsUpdatingSettings(false); }
    };

    const handleDeleteRecipe = async (id) => {
        if (!window.confirm('Delete this recipe?')) return;
        try {
            const res = await fetch(`/api/chef/recipes/${id}`, {
                method: 'DELETE',
                headers: getAuthHeaders()
            });
            if (res.ok) fetchRecipes();
        } catch (err) { console.error(err); }
    };

    const handlePaymentApproval = async (id, status) => {
        try {
            const res = await fetch(`/api/chef/payments/${id}`, {
                method: 'PUT',
                headers: getAuthHeaders(),
                body: JSON.stringify({ status })
            });
            if (res.ok) fetchPayments();
        } catch (err) { console.error(err); }
    };

    return (
        <div className="chef-hub-container">
            <header className="chef-hub-header">
                <h1>CULINARY COMMAND CENTER</h1>
                <div className="chef-tabs">
                    <button className={activeTab === 'recipes' ? 'active' : ''} onClick={() => setActiveTab('recipes')}>RECIPE MANAGER</button>
                    <button className={activeTab === 'payments' ? 'active' : ''} onClick={() => setActiveTab('payments')}>CHEF BOOK ACCESS APPROVALS</button>
                </div>
            </header>

            {activeTab === 'recipes' && (
                <>
                    <div className="global-settings-card">
                        <h2>GLOBAL PRICING ENGINE</h2>
                        <form onSubmit={handleSettingsSubmit} className="settings-form">
                            <label>Chef Book Price ($)</label>
                            <input type="number" value={chefBookPrice} onChange={e => setChefBookPrice(e.target.value)} required />
                            <button type="submit" disabled={isUpdatingSettings}>{isUpdatingSettings ? 'SAVING...' : 'UPDATE PRICE'}</button>
                        </form>
                    </div>
                    <div className="chef-content-grid">
                        <div className="chef-form-section">
                            <h2>{editingRecipeId ? 'EDIT RECIPE' : 'POST NEW RECIPE'}</h2>
                            <form onSubmit={handleRecipeSubmit} className="chef-form">
                                <input type="text" placeholder="Recipe Title" value={title} onChange={e => setTitle(e.target.value)} required />

                                <label style={{ color: '#888', fontSize: '12px' }}>
                                    {editingRecipeId ? 'Replace Image (optional)' : 'Recipe Image'}
                                </label>
                                <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} required={!editingRecipeId} />

                                <textarea placeholder="Ingredients (one per line)" value={ingredients} onChange={e => setIngredients(e.target.value)} required rows={4} />
                                <textarea placeholder="Instructions (one per line)" value={instructions} onChange={e => setInstructions(e.target.value)} required rows={4} />
                                <input type="text" placeholder="Video URL (Optional)" value={videoUrl} onChange={e => setVideoUrl(e.target.value)} />
                                <div className="macros-inputs">
                                    <input type="number" placeholder="Calories" value={calories} onChange={e => setCalories(e.target.value)} required />
                                    <input type="number" placeholder="Protein (g)" value={protein} onChange={e => setProtein(e.target.value)} required />
                                    <input type="number" placeholder="Carbs (g)" value={carbs} onChange={e => setCarbs(e.target.value)} required />
                                </div>
                                <div style={{ display: 'flex', gap: '10px' }}>
                                    <button type="submit" disabled={isUploading} style={{ flex: 1 }}>
                                        {isUploading ? 'SAVING...' : (editingRecipeId ? 'SAVE CHANGES' : 'DEPLOY RECIPE')}
                                    </button>
                                    {editingRecipeId && (
                                        <button type="button" onClick={handleCancelEdit} style={{ background: '#333' }}>
                                            CANCEL
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>

                        <div className="chef-table-section">
                            <h2>RECIPE DATABASE</h2>
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>Image</th>
                                        <th>Title</th>
                                        <th>Macros (C/P/C)</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recipes.map(r => (
                                        <tr key={r._id}>
                                            <td><img src={r.imageUrl} alt={r.title} className="table-img" /></td>
                                            <td>{r.title}</td>
                                            <td>{r.calories} / {r.protein}g / {r.carbs}g</td>
                                            <td>
                                                <div className="action-btns" style={{ flexDirection: 'column', gap: '5px' }}>
                                                    <button className="del-btn" style={{ borderColor: '#00bcd4', color: '#00bcd4' }} onClick={() => handleEditClick(r)}>Edit</button>
                                                    <button className="del-btn" onClick={() => handleDeleteRecipe(r._id)}>Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {recipes.length === 0 && <tr><td colSpan="4">No recipes deployed yet.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

                    {activeTab === 'payments' && (
                        <div className="chef-table-section full-width">
                            <h2>PENDING CHEF BOOK APPROVALS</h2>
                            <table className="modern-table">
                                <thead>
                                    <tr>
                                        <th>User</th>
                                        <th>Receipt</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {payments.map(p => (
                                        <tr key={p._id}>
                                            <td>{p.user?.firstName} {p.user?.lastName} <br /><small>{p.user?.email}</small></td>
                                            <td>
                                                <a href={p.receiptUrl} target="_blank" rel="noreferrer" className="view-receipt-btn">View Slip</a>
                                            </td>
                                            <td>${p.amount}</td>
                                            <td><span className={`status-badge ${p.status}`}>{p.status.toUpperCase()}</span></td>
                                            <td>
                                                {p.status === 'pending' && (
                                                    <div className="action-btns">
                                                        <button className="approve-btn" onClick={() => handlePaymentApproval(p._id, 'approved')}>Approve</button>
                                                        <button className="reject-btn" onClick={() => handlePaymentApproval(p._id, 'rejected')}>Reject</button>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {payments.length === 0 && <tr><td colSpan="5">No pending access requests.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    )}
        </div>
    );
};

export default AdminChefHub;
