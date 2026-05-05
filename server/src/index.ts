import express from 'express';
import cors from 'cors';
import categoriesRouter from './routes/categories';
import postsRouter from './routes/posts';
import commentsRouter from './routes/comments';
import likesRouter from './routes/likes';
import favoritesRouter from './routes/favorites';
import reportsRouter from './routes/reports';
import usersRouter from './routes/users';

const app = express();
const PORT = 8080;

app.use(cors());
app.use(express.json());

app.use('/api/categories', categoriesRouter);
app.use('/api/posts', postsRouter);
app.use('/api/comments', commentsRouter);
app.use('/api/likes', likesRouter);
app.use('/api/favorites', favoritesRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/users', usersRouter);

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
