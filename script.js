// ================= Firebase =================
const firebaseConfig = {
    apiKey: "AIzaSyBJhNFaVGb8PvULrOPpqqUSkMEqUR8ylYM",
    authDomain: "gestion-conge-48a30.firebaseapp.com",
    projectId: "gestion-conge-48a30",
    storageBucket: "gestion-conge-48a30.firebasestorage.app",
    messagingSenderId: "695903438012",
    appId: "1:695903438012:web:83f1a9a018da453d9fbcb9",
    measurementId: "G-80T9K9B1BX"
};
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
console.log("Firebase Firestore ready!");

// ================= المستخدمين التجريبيين =================
const users = [
    {email: "admin123@gmail.com", pass: "123456", role: "admin"},
    {email: "employee123@gmail.com", pass: "123456", role: "employee"}
];

// ================= تسجيل الدخول =================
if(document.getElementById("loginBtn")){
    document.getElementById("loginBtn").addEventListener("click", () => {
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const pass = document.getElementById("loginPass").value.trim();
        if(!email || !pass){ alert("Veuillez saisir l'email et le mot de passe !"); return; }
        const user = users.find(u => u.email.toLowerCase()===email && u.pass===pass);
        if(user){
            localStorage.setItem("currentUser", JSON.stringify(user));
            window.location.href = user.role==="admin"?"admin.html":"employee.html";
        } else alert("Email ou mot de passe incorrect !");
    });
}

// ================= صفحة الموظف =================
if(document.getElementById("sendRequest")){
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if(!currentUser || currentUser.role !== "employee"){
        alert("Vous devez être connecté en tant qu'employé !");
        window.location.href = "index.html";
    }

    document.getElementById("sendRequest").addEventListener("click", async () => {
        const nom = document.getElementById("nom").value.trim();
        const prenom = document.getElementById("prenom").value.trim();
        const service = document.getElementById("service").value;
        const type = document.getElementById("type").value;
        const start = document.getElementById("start").value;
        const end = document.getElementById("end").value;
        const reason = document.getElementById("reason").value.trim();
        const role = document.getElementById("role").value;

        if(!nom||!prenom||!service||!type||!start||!end||!role){
            alert("Veuillez remplir tous les champs !");
            return;
        }

        try{
            await db.collection("requests").add({
                nom, prenom, service, type, start, end, reason, role,
                status:"En attente",
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            alert("Demande envoyée avec succès !");
            document.getElementById("nom").value = "";
            document.getElementById("prenom").value = "";
            document.getElementById("service").selectedIndex = 0;
            document.getElementById("type").selectedIndex = 0;
            document.getElementById("start").value = "";
            document.getElementById("end").value = "";
            document.getElementById("reason").value = "";
            document.getElementById("role").selectedIndex = 0;
        } catch(err){ console.error(err); alert("Erreur lors de l'envoi du formulaire !"); }
    });
}

// ================= صفحة المدير =================
if(document.getElementById("box")){
    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if(!currentUser || currentUser.role !== "admin"){
        alert("Vous devez être connecté en tant qu'admin !");
        window.location.href = "index.html";
    }

    // تحديث مباشر من Firestore
    db.collection("requests").orderBy("createdAt","desc")
      .onSnapshot(snapshot => {
        let html = "";
        snapshot.forEach(doc=>{
            const r = doc.data();
            const color = r.status==="Accepté"?"green":r.
status==="Refusé"?"red":"orange";
            html += `<div class="card">
                <p><strong>${r.nom} ${r.prenom}</strong></p>
                <p>Service: ${r.service}</p>
                <p>Rôle: ${r.role}</p>
                <p>Durée: ${r.start} → ${r.end}</p>
                <p>Motif: ${r.reason}</p>
                <p style="color:${color}; font-weight:bold;">${r.status}</p>
                <button class="ok" onclick="updateStatus('${doc.id}','Accepté')">Accepter</button>
                <button class="no" onclick="updateStatus('${doc.id}','Refusé')">Refuser</button>
            </div>`;
        });
        document.getElementById("box").innerHTML = html;
    });

    async function updateStatus(id,status){
        try{ await db.collection("requests").doc(id).update({status}); }
        catch(err){ console.error(err); alert("Erreur lors de la mise à jour du statut !"); }
    }
}
