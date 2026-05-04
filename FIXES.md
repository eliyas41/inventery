# What Was Fixed

## 🔴 Critical fixes
1. **Hardcoded password removed** — `sari/sari123` backdoor in `authRoutes.js` is gone. All auth now goes through MongoDB + bcrypt.
2. **Fake JWT removed** — `authController.js` was generating `'jwt-token-' + Date.now()`. Replaced with real `jwt.sign()` using your secret.
3. **Products now use MongoDB** — `productController.js` and `productRoutes.js` are wired to the `Product` model. Data persists across restarts.
4. **Customers now use MongoDB** — new `Customer` model created, `customerController.js` fully rewritten with Mongoose.
5. **Sales now use MongoDB** — `Sale` model expanded, `saleController.js` rewritten.
6. **Auth middleware fixed** — now reads token from HttpOnly cookie instead of `x-auth-token` header.
7. **Role lockdown on register** — `role` from `req.body` is ignored. All new registrations are `staff`. Promote via MongoDB.
8. **Strong JWT secret** — `.env` updated with a cryptographically random 64-byte secret.

## 🚀 How to run

### First time setup
```bash
# 1. Start MongoDB
brew services start mongodb-community   # macOS
sudo systemctl start mongod             # Linux

# 2. Install dependencies
cd backend && npm install

# 3. Seed the database (creates admin user + sample products)
npm run seed

# 4. Start backend
npm run dev

# 5. Start frontend (new terminal)
cd ../frontend && npm install && npm run dev
```

### Login after seeding
- Username: `sari`
- Password: `ChangeMe123!`
- ⚠️ Change the password immediately after first login!

### Promote a user to admin via MongoDB Compass
```
db.users.updateOne({ username: "yourusername" }, { $set: { role: "admin" } })
```
