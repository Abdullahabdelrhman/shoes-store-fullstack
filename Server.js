const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'DELETE', 'PUT'],
    allowedHeaders: ['Content-Type']
}));

app.use(express.json());

const dbURI = "mongodb://127.0.0.1:27017/shoesStore";

mongoose.connect(dbURI)
    .then(() => console.log("✅ متصل بـ MongoDB بنجاح!"))
    .catch(err => console.error("❌ فشل الاتصال بالقاعدة:", err.message));


const User = mongoose.model('User', new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: 'user' }
}));

const Product = mongoose.model('Product', new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: String, required: true },
    image: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
}));

const Settings = mongoose.model('Settings', new mongoose.Schema({
    whatsapp: { type: String, default: "201012345678" }
}));


app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (email === "admin@shein.com" && password === "123") {
            return res.json({ 
                success: true,
                user: { username: "Admin Abdullah", email: "admin@shein.com", role: "admin" } 
            });
        }

        const user = await User.findOne({ email, password });
        if (user) {
            res.json({ success: true, user });
        } else {
            res.status(401).json({ success: false, message: "البريد أو كلمة المرور غير صحيحة" });
        }
    } catch (err) { res.status(500).json({ message: "خطأ في السيرفر" }); }
});

app.post('/api/register', async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const newUser = new User({ username, email, password });
        await newUser.save();
        res.json({ success: true });
    } catch (err) {
        res.status(400).json({ success: false, message: "الإيميل مسجل مسبقاً أو بيانات ناقصة" });
    }
});

app.get('/api/settings', async (req, res) => {
    try {
        let settings = await Settings.findOne();
        if (!settings) settings = await Settings.create({});
        res.json(settings);
    } catch (err) { res.status(500).send(err); }
});

app.post('/api/settings', async (req, res) => {
    try {
        const { whatsapp } = req.body;
        await Settings.findOneAndUpdate({}, { whatsapp }, { upsert: true });
        res.json({ success: true });
    } catch (err) { res.status(500).send(err); }
});

app.get('/api/products', async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (err) { res.status(500).send(err); }
});

app.post('/api/products', async (req, res) => {
    try {
        const newProduct = new Product(req.body);
        await newProduct.save();
        res.status(201).json({ success: true });
    } catch (err) { res.status(400).send(err); }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (err) { res.status(500).send(err); }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 السيرفر شغال بنجاح على بورت: ${PORT}`);
    console.log(`🔗 رابط التجربة: http://127.0.0.1:${PORT}/api/settings`);
});