import { db } from '../drizzle/index.js';
import express from 'express';
import { usersTable, sessionTable } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';
import { randomBytes, createHmac } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { ensureAuthenticated } from '../middlewares/authentication.middleware.js';
const router = express.Router();

router.get('/', ensureAuthenticated, async (req, res) => { //RETURNS LOGGED IN USER
    const user = req.user;

    return res.json({ user: user });
});

router.patch('/', ensureAuthenticated, async (req, res) => {
    const user = req.user;

    const { name } = req.body;
    if(!name){
        return res.status(401).json({error:"Name needs to be send with the patch request!"});
    };
    await db.update(usersTable).set({ name }).where(eq(usersTable.id, user.id));
    return res.status(200).json({ status: "success" });
});

router.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    const [existingUser] = await db.select()
        .from(usersTable)
        .where(eq(usersTable.email, email));

    if (existingUser) {
        return res
            .status(400)
            .json({ error: `User with email:${existingUser.email} already exists !` });
    };

    const salt = randomBytes(256).toString('hex');
    const encrepted = createHmac('sha256', salt).update(password).digest('hex');

    const [user] = await db.insert(usersTable).values({
        name,
        email,
        password: encrepted,
        hash: salt
    }).returning({ id: usersTable.id });

    return res.status(200).json({ status: "success", user: user });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const [user] = await db.select().from(usersTable).where(
        eq(usersTable.email, email)
    )

    if (!user) {
        res.status(400)
            .json({ error: "user with email does not exist!" });
    }
    const smth = createHmac('sha256', user.hash).update(password).digest('hex');

    if (!(smth == user.password)) {
        return res.status(400)
            .json({ error: "Invalid Password!" });
    }
    // const [session] = await db
    // .insert(sessionTable)
    // .values({
    //     userId: user.id
    // })
    // .returning({ id: sessionTable.sessionId})

    const payload = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
    };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '30m' });


    return res.status(200)
        .json({
            loggedIn: "success",
            token
        });
})

export default router;