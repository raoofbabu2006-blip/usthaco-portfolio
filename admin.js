import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyAuRZsH87aZOtOAomJFPDlghhKIKD3l_Nw",
    authDomain: "usthaco-creative.firebaseapp.com",
    projectId: "usthaco-creative",
    storageBucket: "usthaco-creative.firebasestorage.app",
    messagingSenderId: "921192844358",
    appId: "1:921192844358:web:bb5ab3a96a3c40f89a0e47"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");
const logoutBtn = document.getElementById("logoutBtn");
const loginError = document.getElementById("loginError");

// Auth State Observer
onAuthStateChanged(auth, (user) => {
    if (user) {
        loginSection.style.display = "none";
        dashboardSection.style.display = "block";
        logoutBtn.style.display = "inline-block";
        loadAdminWorks();
    } else {
        loginSection.style.display = "block";
        dashboardSection.style.display = "none";
        logoutBtn.style.display = "none";
    }
});

// Login
document.getElementById("loginBtn").addEventListener("click", async () => {
    const email = document.getElementById("adminEmail").value.trim();
    const pass = document.getElementById("adminPass").value;
    loginError.textContent = "";

    try {
        await signInWithEmailAndPassword(auth, email, pass);
    } catch (err) {
        loginError.textContent = "Invalid email or password!";
    }
});

// Logout
logoutBtn.addEventListener("click", () => signOut(auth));

// Add New Work
document.getElementById("addWorkBtn").addEventListener("click", async () => {
    const title = document.getElementById("workTitle").value.trim();
    const category = document.getElementById("workCategory").value;
    const link = document.getElementById("workLink").value.trim();
    const thumbnail = document.getElementById("workThumb").value.trim();
    const description = document.getElementById("workDesc").value.trim();

    if (!title || !link) {
        alert("Please enter Project Title and Video/Project Link!");
        return;
    }

    const btn = document.getElementById("addWorkBtn");
    btn.textContent = "Publishing...";
    btn.disabled = true;

    try {
        await addDoc(collection(db, "works"), {
            title,
            category,
            link,
            thumbnail,
            description,
            createdAt: serverTimestamp()
        });

        document.getElementById("workTitle").value = "";
        document.getElementById("workLink").value = "";
        document.getElementById("workThumb").value = "";
        document.getElementById("workDesc").value = "";

        alert("Work published successfully!");
        loadAdminWorks();
    } catch (err) {
        alert("Error publishing work: " + err.message);
    } finally {
        btn.textContent = "+ Publish Work";
        btn.disabled = false;
    }
});

// Load Works in Admin
async function loadAdminWorks() {
    const list = document.getElementById("adminWorkList");
    list.innerHTML = "<p style='color:#A0A0A0;'>Loading...</p>";

    const q = query(collection(db, "works"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    if (snapshot.empty) {
        list.innerHTML = "<p style='color:#A0A0A0;'>No works added yet.</p>";
        return;
    }

    list.innerHTML = "";
    snapshot.forEach((docSnap) => {
        const work = docSnap.data();
        const item = document.createElement("div");
        item.className = "work-item";
        item.innerHTML = `
            <div>
                <strong style="color:#FFD200;">${work.title}</strong> 
                <span style="font-size:0.8rem; color:#A0A0A0;">(${work.category})</span>
                <p style="font-size:0.85rem; color:#ccc; margin-top:4px;">${work.link}</p>
            </div>
            <button class="btn-delete" onclick="deleteWork('${docSnap.id}')">Delete</button>
        `;
        list.appendChild(item);
    });
}

// Delete Work
window.deleteWork = async function(id) {
    if (confirm("Are you sure you want to delete this work?")) {
        await deleteDoc(doc(db, "works", id));
        loadAdminWorks();
    }
};