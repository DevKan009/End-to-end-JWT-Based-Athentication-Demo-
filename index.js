import ('dotenv/config');
import express from 'express';
import userRouter from './routes/user.routes.js';
import adminRouter from './routes/admin.routes.js';
import { auth } from './middlewares/authentication.middleware.js'


const app = express();

app.use(express.json());
app.use(auth);

app.get('/', (req,res)=>{
    res.status(200).send("SERVER IS RUNNING!!");
})

app.use('/user', userRouter);
app.use('/admin', adminRouter);


app.listen(process.env.PORT ?? 8000, ()=>{
    console.log(`Server is running on Port: ${process.env.PORT ?? 8000}`);
})