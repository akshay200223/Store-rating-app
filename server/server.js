const express  = require('express');
const cors     = require('cors');
const dotenv   = require('dotenv');

dotenv.config();

const authRoutes  = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const userRoutes  = require('./routes/user.routes');
const ownerRoutes = require('./routes/owner.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',  authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/user',  userRoutes);
app.use('/api/owner', ownerRoutes);

// health check
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
