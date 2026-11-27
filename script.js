import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAuRZsH87aZOtOAomJFPDlghhKIKD3l_Nw",
    authDomain: "usthaco-creative.firebaseapp.com",
    projectId: "usthaco-creative",
    storageBucket: "usthaco-creative.firebasestorage.app",
    messagingSenderId: "921192844358",
    appId: "1:921192844358:web:bb5ab3a96a3c40f89a0e47"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const portfolioContainer = document.getElementById("portfolio-container");

async function loadPortfolio() {
    try {
        const q = query(collection(db, "works"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            portfolioContainer.innerHTML = `
                <div class="empty-state">
                    <p>No works published yet. Login to Admin Panel to add projects!</p>
                </div>`;
            return;
        }

        portfolioContainer.innerHTML = "";
        snapshot.forEach((doc) => {
            const work = doc.data();
            const thumbStyle = work.thumbnail 
                ? `style="background-image: url('${work.thumbnail}')"` 
                : "";

            const card = document.createElement("div");
            card.className = "work-card";
            card.dataset.category = work.category;
            card.innerHTML = `
                <div class="video-placeholder" ${thumbStyle} onclick="window.open('${work.link}', '_blank')">
                    <div class="play-btn">▶</div>
                </div>
                <div class="work-info">
                    <div class="work-category">${work.category}</div>
                    <h3>${work.title}</h3>
                    <p>${work.description || ""}</p>
                </div>
            `;
            portfolioContainer.appendChild(card);
        });
    } catch (error) {
        console.error("Error loading works:", error);
        portfolioContainer.innerHTML = `
            <div class="empty-state">
                <p>Unable to load works. Please check your connection.</p>
            </div>`;
    }
}

window.filterWork = function(category, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    document.querySelectorAll('.work-card').forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
};

loadPortfolio();