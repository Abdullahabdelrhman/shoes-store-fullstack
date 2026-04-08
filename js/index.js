// 1. حماية الصفحة (الـ Guard) - يظل كما هو للتحقق من تسجيل الدخول محلياً
const user = JSON.parse(localStorage.getItem('currentUser'));

if (!user || !user.loggedIn) {
    window.location.href = './Componnt/auth.html'; 
}

// 2. المتغيرات الأساسية
const productList = document.getElementById('product-list');
const MY_PHONE = "201XXXXXXXXX"; 
const API_URL = "http://localhost:5000/api/products"; // رابط السيرفر بتاعك

// 3. دالة جلب المنتجات من الباك إيند
async function displayProducts() {
    try {
        // إظهار رسالة تحميل بسيطة
        productList.innerHTML = "<p class='text-center col-span-full'>جاري تحميل المنتجات...</p>";

        // جلب البيانات من السيرفر
        const response = await fetch(API_URL);
        
        if (!response.ok) throw new Error("فشل الاتصال بالسيرفر");

        const products = await response.json();

        // تنظيف القائمة
        productList.innerHTML = "";

        if (products.length === 0) {
            productList.innerHTML = `
                <div class="col-span-full text-center py-10">
                    <p class="text-gray-500 text-xl">لا يوجد منتجات حالياً في قاعدة البيانات.</p>
                </div>
            `;
            return;
        }

        let productsHTML = "";

        products.forEach(product => {
            const message = encodeURIComponent(`أهلاً، أريد طلب حذاء: ${product.name}\nالسعر: ${product.price}`);
            const whatsappLink = `https://wa.me/${MY_PHONE}?text=${message}`;

            productsHTML += `
                <div class="bg-white rounded-xl shadow-md overflow-hidden p-4 hover:shadow-lg transition-shadow duration-300">
                    <div class="relative">
                        <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover rounded-lg mb-4 shadow-sm" onerror="this.src='https://via.placeholder.com/300x200?text=No+Image'">
                        <span class="absolute top-2 right-2 bg-pink-500 text-white text-xs px-2 py-1 rounded">جديد</span>
                    </div>
                    <h3 class="font-bold text-lg text-gray-800 mb-1">${product.name}</h3>
                    <p class="text-pink-600 font-bold mb-4 text-xl">${product.price}</p>
                    <a href="${whatsappLink}" target="_blank" 
                       class="flex items-center justify-center bg-green-500 text-white py-2 rounded-lg font-bold hover:bg-green-600 transition-colors">
                       <svg class="w-5 h-5 ml-2" fill="currentColor" viewBox="0 0 24 24" width="20"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.588-5.946 0-6.556 5.332-11.888 11.888-11.888 3.176 0 6.161 1.237 8.404 3.48s3.48 5.228 3.48 8.404c0 6.556-5.332 11.888-11.888 11.888-2.003 0-3.971-.505-5.713-1.464l-6.27 1.643zm6.203-3.951c1.558.925 3.31 1.414 5.099 1.414 5.399 0 9.791-4.393 9.791-9.791 0-2.615-1.02-5.073-2.871-6.923-1.851-1.852-4.31-2.871-6.923-2.871-5.399 0-9.791 4.393-9.791 9.791 0 1.903.548 3.759 1.585 5.378l-1.037 3.784 3.882-1.018z"/></svg>
                       اطلب عبر واتساب
                    </a>
                </div>
            `;
        });

        productList.innerHTML = productsHTML;

    } catch (error) {
        console.error("Error:", error);
        productList.innerHTML = `<p class='text-center col-span-full text-red-500'>حدث خطأ أثناء جلب البيانات من السيرفر. تأكد من تشغيل الباك إيند.</p>`;
    }
}

// تشغيل الدالة
displayProducts();