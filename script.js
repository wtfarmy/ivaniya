// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
    apiKey: "AIzaSyBNy88sYj6Fe3X-HX1qd_Z7gsv5bnzW4UY",
    authDomain: "ivaniyabiharindia110.firebaseapp.com",
    projectId: "ivaniyabiharindia110",
    storageBucket: "ivaniyabiharindia110.firebasestorage.app",
    messagingSenderId: "105221212925",
    appId: "1:105221212925:web:125770bd0c7f59ce264c94",
    measurementId: "G-PZFDPVQQGL"
};

// --- ImgBB API CONFIG ---
const IMGBB_API_KEY = "4186ab8ec8387cd72d8b75cbd9e96cfe";

// Import Firebase
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc } from "https://www.gstatic.com/firebasejs/9.6.10/firebase-firestore.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const prodCol = collection(db, "products");

// --- MODAL LOGIC (Details Pop-up) ---
const openModal = (p) => {
    document.getElementById('modalName').innerText = p.name;
    document.getElementById('modalImg').src = p.img;
    document.getElementById('modalPrice').innerText = '$' + p.price;
    document.getElementById('modalDetails').innerText = p.details || 'Premium quality medical supply by Ivaniya Healthcare.';
    document.getElementById('modalBadge').innerText = p.badge || 'Essential';
    
    const badgeEl = document.getElementById('modalBadge');
    badgeEl.className = `inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-2 ${p.badge === 'Fire' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`;
    
    let stars = '';
    const rating = p.rating || 5;
    for(let i=0; i<5; i++) stars += `<i class="${i < Math.floor(rating) ? 'fas' : 'far'} fa-star"></i> `;
    document.getElementById('modalRating').innerHTML = stars + ` (${rating})`;
    
    document.getElementById('modalBuyBtn').onclick = () => {
        const message = encodeURIComponent(`Hello! I want to order this product:\n\n*Name:* ${p.name}\n*Price:* $${p.price}`);
        window.open(`https://wa.me/919508544256?text=${message}`, '_blank');
    };

    const modal = document.getElementById('productModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
};

window.closeModal = function() {
    const modal = document.getElementById('productModal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
};

// --- CUSTOMER SIDE (index.html) ---
if (document.getElementById('productContainer')) {
    const container = document.getElementById('productContainer');

    async function loadProducts() {
        try {
            const snapshot = await getDocs(prodCol);
            container.innerHTML = '';
            
            if (snapshot.empty) {
                container.innerHTML = '<p class="text-gray-400 p-5">No products available.</p>';
                return;
            }

            snapshot.forEach(docSnap => {
                const p = docSnap.data();
                const card = document.createElement('div');
                card.className = "min-w-[280px] md:min-w-[320px] bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-300 group flex-shrink-0";
                
                card.innerHTML = `
                    <div class="relative overflow-hidden h-56 bg-gray-50">
                        <span class="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-blue-600 shadow-sm">${p.badge || 'Essential'}</span>
                        <img src="${p.img}" class="w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-500" onerror="this.src='https://via.placeholder.com/300?text=Medicine'">
                    </div>
                    <div class="p-6">
                        <h3 class="font-bold text-xl text-gray-800 truncate">${p.name}</h3>
                        <div class="flex items-center justify-between mt-3">
                            <p class="text-2xl font-black text-blue-600">$${p.price}</p>
                            <div class="flex items-center text-yellow-400 text-sm">
                                <i class="fas fa-star mr-1"></i> ${p.rating || '5.0'}
                            </div>
                        </div>
                        <div class="mt-6 flex gap-3">
                            <button class="buy-now flex-[2] bg-slate-900 text-white py-3 rounded-xl font-bold hover:bg-blue-600 transition-all shadow-lg">Buy Now</button>
                            <button class="view-details flex-1 bg-gray-50 text-gray-500 py-3 rounded-xl font-bold hover:bg-gray-100 transition-all border border-gray-100">View</button>
                        </div>
                    </div>
                `;

                card.querySelector('.view-details').onclick = () => openModal(p);
                card.querySelector('.buy-now').onclick = () => {
                    window.open(`https://wa.me/919508544256?text=Order: ${encodeURIComponent(p.name)}`, '_blank');
                };
                container.appendChild(card);
            });
        } catch (e) { console.error("Error:", e); }
    }
    loadProducts();
}

// --- ADMIN SIDE (admin.html) ---
const addBtn = document.getElementById('addBtn');
if (addBtn) {
    addBtn.onclick = async () => {
        const name = document.getElementById('pName').value;
        const badge = document.getElementById('pBadge').value;
        const price = document.getElementById('pPrice').value;
        const rating = document.getElementById('pRating').value;
        const details = document.getElementById('pDetail').value;
        const fileInput = document.getElementById('pImgFile'); // Updated ID

        if(!name || !price || !fileInput.files[0]) {
            return alert("Please fill Name, Price and Select a Photo!");
        }

        try {
            // UI State Change
            addBtn.innerText = "Uploading Image...";
            addBtn.disabled = true;

            // 1. Upload to ImgBB
            const formData = new FormData();
            formData.append("image", fileInput.files[0]);

            const imgResponse = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
                method: "POST",
                body: formData
            });
            const imgData = await imgResponse.json();

            if(!imgData.success) throw new Error("Image Upload Failed");

            const finalImgUrl = imgData.data.url;

            // 2. Prepare Data for Firebase
            const product = {
                name: name,
                badge: badge,
                price: price,
                rating: rating,
                img: finalImgUrl, // Link from ImgBB
                details: details
            };

            addBtn.innerText = "Saving Product...";
            await addDoc(prodCol, product);
            
            alert("Success! Product Added to Inventory.");
            location.reload();

        } catch (e) {
            console.error("Error:", e);
            alert("Something went wrong!");
            addBtn.innerText = "Save to Inventory";
            addBtn.disabled = false;
        }
    };

    async function loadAdminList() {
        const list = document.getElementById('adminProductList');
        if(!list) return;
        const snapshot = await getDocs(prodCol);
        list.innerHTML = ''; 
        snapshot.forEach(productDoc => {
            const p = productDoc.data();
            const item = document.createElement('div');
            item.className = "flex justify-between items-center p-4 border rounded-2xl bg-white shadow-sm mb-3";
            item.innerHTML = `
                <div class="flex items-center gap-4">
                    <img src="${p.img}" class="w-12 h-12 rounded-xl object-cover" onerror="this.src='https://via.placeholder.com/50'">
                    <div>
                        <p class="font-bold text-gray-800">${p.name}</p>
                        <p class="text-xs text-gray-500">$${p.price}</p>
                    </div>
                </div>
                <button class="del-btn bg-red-50 text-red-500 p-3 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            item.querySelector('.del-btn').onclick = () => deleteProd(productDoc.id);
            list.appendChild(item);
        });
    }
    loadAdminList();
}

const deleteProd = async (id) => {
    if(confirm("Delete product permanently?")) {
        try {
            await deleteDoc(doc(db, "products", id));
            location.reload();
        } catch (e) {
            alert("Error deleting product");
        }
    }
};