import express from 'express';
import { ensureAuthenticated, restrictToRole } from '../middlewares/authentication.middleware.js';

const router = express.Router();

router.get('/', ensureAuthenticated, restrictToRole("admin"), (req, res) => {
    res.send("hello admin!");
})




export default router;