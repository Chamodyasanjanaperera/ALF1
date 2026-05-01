import express from "express";
import {
    createRecipe,
    getRecipes,
    updateRecipe,
    deleteRecipe,
    createChefPayment,
    getChefPayments,
    approveChefPayment,
    checkChefAccess,
    getChefSettings,
    updateChefSettings
} from "../Controllers/chefController.js";

const router = express.Router();

// Public / Semi-Public Routes
router.get("/recipes", getRecipes);
router.get("/settings", getChefSettings);

// Admin Only Routes for Recipes
router.post("/recipes", createRecipe);
router.put("/recipes/:id", updateRecipe);
router.delete("/recipes/:id", deleteRecipe);

// User Routes for Chef Payments
router.post("/payments", createChefPayment);
router.get("/access", checkChefAccess);

// Admin Routes for Chef Payments
router.get("/payments", getChefPayments);
router.put("/payments/:id", approveChefPayment);

// Admin Routes for Settings
router.put("/settings", updateChefSettings);

export default router;
