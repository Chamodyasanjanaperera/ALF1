import { Recipe } from "../Models/Recipe.js";
import { ChefPayment } from "../Models/ChefPayment.js";
import { ChefSettings } from "../Models/ChefSettings.js";

// --- RECIPE MANAGEMENT ---

export const createRecipe = async (req, res) => {
  try {
    const { title, imageUrl, ingredients, instructions, videoUrl, calories, protein, carbs } = req.body;
    
    if (!title || !imageUrl || !ingredients || !instructions || calories === undefined || protein === undefined || carbs === undefined) {
      return res.status(400).json({ error: "All required fields must be provided." });
    }

    const recipe = new Recipe({
      title,
      imageUrl,
      ingredients,
      instructions,
      videoUrl,
      calories,
      protein,
      carbs
    });

    await recipe.save();
    res.status(201).json({ message: "Recipe created successfully", recipe });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.find().sort({ createdAt: -1 });
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const updateRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedData = req.body;
    
    const recipe = await Recipe.findByIdAndUpdate(id, updatedData, { new: true });
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    res.status(200).json({ message: "Recipe updated successfully", recipe });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const deleteRecipe = async (req, res) => {
  try {
    const { id } = req.params;
    const recipe = await Recipe.findByIdAndDelete(id);
    if (!recipe) return res.status(404).json({ error: "Recipe not found" });

    res.status(200).json({ message: "Recipe deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// --- CHEF PAYMENT MANAGEMENT ---

export const createChefPayment = async (req, res) => {
  try {
    const { receiptUrl, amount } = req.body;
    const userId = req.user.id;

    if (!receiptUrl) {
        return res.status(400).json({ error: "Receipt URL is required" });
    }

    // Check if user already has a pending or approved payment
    const existing = await ChefPayment.findOne({ user: userId, status: { $in: ["pending", "approved"] } });
    if (existing) {
        return res.status(400).json({ error: `You already have a ${existing.status} request for the Chef Book.` });
    }

    const payment = new ChefPayment({
      user: userId,
      receiptUrl,
      amount
    });

    await payment.save();
    res.status(201).json({ message: "Payment submitted successfully. Awaiting admin approval.", payment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const getChefPayments = async (req, res) => {
  try {
    const payments = await ChefPayment.find().populate("user", "firstName lastName email").sort({ createdAt: -1 });
    res.status(200).json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const approveChefPayment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // should be 'approved' or 'rejected'

    if (!["approved", "rejected"].includes(status)) {
        return res.status(400).json({ error: "Invalid status" });
    }

    const payment = await ChefPayment.findByIdAndUpdate(id, { status }, { new: true });
    if (!payment) return res.status(404).json({ error: "Payment not found" });

    res.status(200).json({ message: `Payment marked as ${status}`, payment });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const checkChefAccess = async (req, res) => {
    try {
        const userId = req.user.id;
        const payment = await ChefPayment.findOne({ user: userId, status: "approved" });
        
        if (payment) {
            return res.status(200).json({ hasAccess: true });
        } else {
            return res.status(200).json({ hasAccess: false });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// --- CHEF SETTINGS MANAGEMENT ---

export const getChefSettings = async (req, res) => {
    try {
        let settings = await ChefSettings.findOne();
        if (!settings) {
            settings = new ChefSettings({ chefBookPrice: 20 });
            await settings.save();
        }
        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const updateChefSettings = async (req, res) => {
    try {
        const { chefBookPrice } = req.body;
        if (chefBookPrice === undefined) {
            return res.status(400).json({ error: "chefBookPrice is required" });
        }

        let settings = await ChefSettings.findOne();
        if (!settings) {
            settings = new ChefSettings({ chefBookPrice });
        } else {
            settings.chefBookPrice = chefBookPrice;
        }
        
        await settings.save();
        res.status(200).json({ message: "Settings updated successfully", settings });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
