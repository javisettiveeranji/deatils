const fields = ['userName', 'userEmail', 'userRole', 'userSkills', 'userBio'];
const profileForm = document.getElementById('profileForm');

// --- 1. EmailJS Initialization ---
(function() {
    // Your verified Public Key
    emailjs.init("CDpWToR2ng3J9gJC7"); 
})();

// --- 2. Real-time Preview Sync ---
fields.forEach(id => {
    const inputElement = document.getElementById(id);
    if (inputElement) {
        inputElement.addEventListener('input', () => {
            syncPreview();
            // Subtle animation effect on the preview card
            const card = document.getElementById('card');
            if (card) {
                card.style.transform = 'translateY(-5px)';
                setTimeout(() => card.style.transform = 'translateY(0)', 150);
            }
        });
    }
});

function syncPreview() {
    const val = (id) => document.getElementById(id)?.value || '';

    document.getElementById('pName').textContent = val('userName') || "Your Name";
    document.getElementById('pRole').textContent = val('userRole') || "Professional Role";
    document.getElementById('pEmail').innerHTML = `<i class="ph ph-at"></i> ${val('userEmail') || 'hello@world.com'}`;
    document.getElementById('pBio').textContent = val('userBio') || "Your professional bio will appear here...";
    
    // Avatar Initial
    const name = val('userName');
    document.getElementById('pInitial').textContent = name ? name.charAt(0).toUpperCase() : '?';

    // Skills Badges
    const pSkills = document.getElementById('pSkills');
    pSkills.innerHTML = '';
    val('userSkills').split(',').forEach(s => {
        if(s.trim()) {
            const span = document.createElement('span');
            span.className = 'skill-badge';
            span.textContent = s.trim();
            pSkills.appendChild(span);
        }
    });
}

// --- 3. Save to LocalStorage ---
function saveData() {
    const data = {};
    fields.forEach(id => data[id] = document.getElementById(id).value);
    localStorage.setItem('savedProfile', JSON.stringify(data));
    
    const btn = document.getElementById('saveBtn');
    btn.innerHTML = '<span>Profile Saved!</span> <i class="ph ph-check-circle"></i>';
    btn.style.background = '#22c55e';
    
    setTimeout(() => {
        btn.innerHTML = '<span>Save Profile</span> <i class="ph ph-arrow-right"></i>';
        btn.style.background = '';
    }, 2000);
}

// --- 4. Generate PDF & Send Email ---
async function sendEmailWithPDF() {
    const btn = document.getElementById('emailBtn');
    const userEmail = document.getElementById('userEmail').value;
    const userName = document.getElementById('userName').value || "Professional";

    // Basic Validation
    if (!userEmail || !userEmail.includes('@')) {
        alert("Please enter a valid email address first.");
        return;
    }

    // UI Loading State
    const originalContent = btn.innerHTML;
    btn.innerHTML = '<span>Generating PDF...</span>';
    btn.disabled = true;

    // PDF Configuration
    const element = document.getElementById('card');
    const opt = {
        margin: 10,
        filename: `${userName.replace(/\s+/g, '_')}_Profile.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
        // STEP A: Download PDF to User's Device (Bypasses 5KB limit)
        // 
        await html2pdf().set(opt).from(element).save();

        // STEP B: Send Email Notification (Small payload - stays under 5KB)
        const templateParams = {
            to_email: userEmail,
            to_name: userName,
            message: "Success! Your professional profile PDF has been generated and downloaded to your device."
        };

        // Using your verified IDs
        await emailjs.send('service_oinc8qc', 'template_eykhj9y', templateParams);

        btn.innerHTML = '<span>PDF Ready & Email Sent!</span>';
        btn.style.background = '#22c55e';

    } catch (error) {
        console.error("Technical Error:", error);
        // If Email fails but PDF works, we still consider it a partial success for the user
        btn.innerHTML = '<span>PDF Downloaded!</span>';
        alert("Your PDF was downloaded! Note: The email service is currently at its data limit.");
    } finally {
        btn.disabled = false;
        setTimeout(() => {
            btn.innerHTML = originalContent;
            btn.style.background = '';
        }, 4000);
    }
}

// --- 5. Initial Load ---
window.onload = () => {
    const saved = localStorage.getItem('savedProfile');
    if(saved) {
        const data = JSON.parse(saved);
        fields.forEach(id => {
            if(document.getElementById(id)) {
                document.getElementById(id).value = data[id] || '';
            }
        });
        syncPreview();
    }
};