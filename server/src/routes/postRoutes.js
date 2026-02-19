import express from "express";
import { authRequired } from "../middleware/authMiddleware.js";
import { authorizeRoles, ROLES } from "../middleware/roleMiddleware.js";
import {
  createPost,
  deletePost,
  getPostById,
  getPosts,
  getPublicPostById,
  getPublicPosts,
  updatePost
} from "../controllers/postController.js";

const router = express.Router();

// Public
router.get("/public", getPublicPosts);
router.get("/public/:id", getPublicPostById);

// Protected
router.get("/", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), getPosts);
router.post("/", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), createPost);
router.get("/:id", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), getPostById);
router.patch("/:id", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), updatePost);
router.delete("/:id", authRequired, authorizeRoles(ROLES.ADMIN, ROLES.EDITOR), deletePost);

export default router;

