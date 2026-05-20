/* 
   TRILOGY OF RESISTANCE - INTERACTIVE EXPERIENCE PANEL JS
   Handles tabs, treatment timelines, chiaroscuro cross-fades, 
   diaspora hub mappings, and sponsorship calculations.
*/

document.addEventListener('DOMContentLoaded', () => {
    // Pre-initialize calculation dashboard
    updateFundingCalculator('associate', 800000);
});

/* --- 1. INTERACTIVE DOCUMENTARY TABS --- */
function switchTab(event, tabId) {
    // Prevent default actions
    if (event) event.preventDefault();

    // Get all tab panels and buttons
    const panels = document.querySelectorAll('.tab-panel');
    const buttons = document.querySelectorAll('.tab-btn');

    // Remove active classes
    panels.forEach(panel => {
        panel.classList.remove('active');
        // Stop any CSS transitions/animations from stuttering
    });
    buttons.forEach(btn => btn.classList.remove('active'));

    // Add active class to current panel and button
    const targetPanel = document.getElementById(tabId);
    if (targetPanel) {
        targetPanel.classList.add('active');
        // Scroll the entire trilogy section into view to keep tab buttons visible
        const trilogySection = document.getElementById('trilogy');
        if (trilogySection) {
            trilogySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
    
    if (event && event.currentTarget) {
        event.currentTarget.classList.add('active');
    }

    // Force recalculate accordion heights on switch
    const activeAccordions = targetPanel.querySelectorAll('.accordion-item.active');
    activeAccordions.forEach(item => {
        const body = item.querySelector('.accordion-body');
        if (body) {
            body.style.maxHeight = body.scrollHeight + "px";
        }
    });
}

/* --- 2. SMOOTH ACCORDION TREATMENT TIMELINES --- */
function toggleAccordion(headerElement) {
    const accordionItem = headerElement.parentElement;
    const accordionBody = accordionItem.querySelector('.accordion-body');
    const isAlreadyActive = accordionItem.classList.contains('active');

    // Close all other accordions inside the same container
    const container = accordionItem.parentElement;
    const allItems = container.querySelectorAll('.accordion-item');
    allItems.forEach(item => {
        item.classList.remove('active');
        const body = item.querySelector('.accordion-body');
        if (body) body.style.maxHeight = null;
    });

    // If it wasn't active, open it
    if (!isAlreadyActive) {
        accordionItem.classList.add('active');
        accordionBody.style.maxHeight = accordionBody.scrollHeight + "px";
    }
}

/* --- 3. CHIAROSCURO INTERVIEW SETUP CROSS-FADE --- */
function toggleArmchair(filmId, showGuest) {
    // If only one argument is provided, default to 'kul' for backward compatibility
    let fId = filmId;
    let sGuest = showGuest;
    if (typeof showGuest === 'undefined') {
        sGuest = filmId;
        fId = 'kul';
    }
    const imgBos = document.getElementById('img-uzman-bos-' + fId);
    const imgKonuk = document.getElementById('img-uzman-konuk-' + fId);
    const btnBos = document.getElementById('btn-bos-' + fId);
    const btnKonuk = document.getElementById('btn-konuk-' + fId);

    if (imgBos && imgKonuk && btnBos && btnKonuk) {
        if (sGuest) {
            imgBos.classList.add('hidden');
            imgKonuk.classList.remove('hidden');
            btnBos.classList.remove('active');
            btnKonuk.classList.add('active');
        } else {
            imgBos.classList.remove('hidden');
            imgKonuk.classList.add('hidden');
            btnBos.classList.add('active');
            btnKonuk.classList.remove('active');
        }
    }
}

/* --- 4. DIASPORA MAP HUB SIMULATOR --- */
function switchHub(hubKey, name, description, coords) {
    // Update Hub Details Card Text
    document.getElementById('map-hub-name').textContent = name;
    document.getElementById('map-hub-desc').textContent = description;
    document.getElementById('map-hub-coords').textContent = coords;

    // Update active Hub Card classes
    const hubCards = document.querySelectorAll('.hub-card');
    hubCards.forEach(card => card.classList.remove('active'));

    // Highlight the clicked card based on click or event target
    let currentCard = null;
    try {
        if (typeof event !== 'undefined' && event && event.currentTarget) {
            currentCard = event.currentTarget;
        }
    } catch (e) {}

    if (!currentCard) {
        currentCard = document.querySelector(`.hub-card[onclick*="'${hubKey}'"]`);
    }

    if (currentCard) {
        currentCard.classList.add('active');
    }

    // Pulse map glow color based on the selected hub
    const mapGlow = document.getElementById('map-glow');
    const colors = {
        santiago: 'radial-gradient(circle, hsla(45, 50%, 50%, 0.18) 0%, transparent 70%)',
        stockholm: 'radial-gradient(circle, hsla(210, 40%, 40%, 0.15) 0%, transparent 70%)',
        sardinia: 'radial-gradient(circle, hsla(145, 40%, 30%, 0.12) 0%, transparent 70%)',
        jakarta: 'radial-gradient(circle, hsla(35, 60%, 40%, 0.15) 0%, transparent 70%)'
    };

    mapGlow.style.background = colors[hubKey] || colors.santiago;
    
    // Add subtle entrance animation to simulation display
    const mapDisplay = document.querySelector('.map-display');
    mapDisplay.style.animation = 'none';
    setTimeout(() => {
        mapDisplay.style.animation = 'fadeIn 0.5s ease-out';
    }, 10);
}

/* --- 5. SPONSORSHIP CALCULATOR & TIERS --- */
let currentSelectedTier = 'associate';

function selectTier(tierKey, amount) {
    // Toggle active classes on tier buttons
    const buttons = document.querySelectorAll('.tier-select-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    let currentBtn = null;
    try {
        if (typeof event !== 'undefined' && event && event.currentTarget) {
            currentBtn = event.currentTarget;
        }
    } catch (e) {}

    if (!currentBtn) {
        currentBtn = document.querySelector(`.tier-select-btn[onclick*="'${tierKey}'"]`);
    }

    if (currentBtn) {
        currentBtn.classList.add('active');
    }

    currentSelectedTier = tierKey;
    updateFundingCalculator(tierKey, amount);
}

function updateFundingCalculator(tierKey, amount) {
    // Total budget of all three projects combined:
    // Evden Sonra (4.000.000) + Kül ve Zeytinyağı (21.500.000) + Paslı Anahtar (25.000.000) = 50.500.000 TL
    const totalBudget = 50500000; // Evden Sonra (4M) + Kül ve Zeytinyağı (21.5M) + Paslı Anahtar (25M)
    const percentage = ((amount / totalBudget) * 100).toFixed(2);

    // Format amount with currency separator in TL (₺)
    const formattedAmount = amount.toLocaleString('tr-TR') + ' ₺';

    // Details Map
    const details = {
        associate: {
            level: 'KÜLTÜREL HAMİ (Associate Producer)',
            fields: 'Ön Yapım, Arşiv Lisansları & Nablus Saha Tespiti',
            credit: 'Associate Producer (Jenerik & IMDb Katkı Listesi)',
            rights: 'Proje Kitapçığı, İsme Özel Sertifika, Gala Davetiyesi (4 Kişilik)'
        },
        coproducer: {
            level: 'ORTAK YAPIMCI (Co-Producer)',
            fields: 'Çekim Ekipmanları, Nablus ve İstanbul Saha Çekimleri',
            credit: 'Co-Producer (Film Başlangıç Jeneriği & IMDb)',
            rights: 'Yayın Öncesi Özel Ön Gösterim, İsme Özel Gala Plaketi'
        },
        executive: {
            level: 'YÜRÜTÜCÜ YAPIMCI (Executive Producer)',
            fields: 'Uluslararası Diaspora Çekimleri (Şili, İsveç) & Post-Prodüksiyon',
            credit: 'Executive Producer (Film Afişi, Jenerik & IMDb)',
            rights: 'Film Haklarında Kısmi Temsil, VIP Gala Protokolü'
        },
        patron: {
            level: 'BAŞ MEDENİYET HAMİSİ (Grand Patron)',
            fields: 'Tüm Üçlemenin Tam Yapım & Küresel Dağıtım/Festival Fonu',
            credit: 'Presented By / Grand Patron (En Başta Ayrı Kart)',
            rights: 'Uluslararası Festivaller Protokolü, Özel Teşekkür Heykelciği'
        }
    };

    const currentDetails = details[tierKey];

    // Update Calculator Values
    document.getElementById('calc-percentage').textContent = percentage + '%';
    const progressBar = document.getElementById('calc-progress-bar');
    progressBar.style.width = percentage + '%';

    document.getElementById('calc-level').textContent = currentDetails.level;
    document.getElementById('calc-fields').textContent = currentDetails.fields;
    document.getElementById('calc-credit').textContent = currentDetails.credit;
    document.getElementById('calc-rights').textContent = currentDetails.rights;
    document.getElementById('calc-total').textContent = formattedAmount;
    
    // Sync to modal form hidden field or readout
    document.getElementById('sponsor-level').value = currentDetails.level;
}

/* --- 6. SPONSORSHIP MODAL LOGIC --- */
function openSponsorModal() {
    const modal = document.getElementById('sponsor-modal');
    modal.classList.add('active');
    
    // Sync current tier calculator level to input pre-fill
    const detailsMap = {
        associate: 'KÜLTÜREL HAMİ (Associate Producer) - 800.000 ₺',
        coproducer: 'ORTAK YAPIMCI (Co-Producer) - 2.500.000 ₺',
        executive: 'YÜRÜTÜCÜ YAPIMCI (Executive Producer) - 5.000.000 ₺',
        patron: 'BAŞ MEDENİYET HAMİSİ (Grand Patron) - 10.000.000 ₺'
    };
    
    document.getElementById('sponsor-level').value = detailsMap[currentSelectedTier] || detailsMap.associate;
}

function closeSponsorModal() {
    const modal = document.getElementById('sponsor-modal');
    modal.classList.remove('active');
}

// Close modal if user clicks outside content card
window.onclick = function(event) {
    const modal = document.getElementById('sponsor-modal');
    if (event.target == modal) {
        modal.classList.remove('active');
    }
}

/* --- 7. FORM SUBMISSION --- */
function handleFormSubmit(event) {
    event.preventDefault();
    
    const name = document.getElementById('sponsor-name').value;
    const email = document.getElementById('sponsor-email').value;
    const phone = document.getElementById('sponsor-phone').value;
    const level = document.getElementById('sponsor-level').value;

    // Display beautiful cinematic confirmation
    alert(`Sayın ${name},\n\nTrilogy of Resistance (Direniş Üçlemesi) projesine yapmış olduğunuz "${level}" ortak yapımcılık ön başvurusu başarıyla alınmıştır.\n\nYapımcı kadromuz en kısa sürede sizinle iletişime geçecektir. Medeniyetimizin hakikat mirasına katkılarınız için teşekkür ederiz.`);
    
    console.log("Ortak Yapım Başvurusu Kaydedildi:", { name, email, phone, level, timestamp: new Date().toISOString() });
    
    // Reset and close
    document.getElementById('sponsorship-form').reset();
    closeSponsorModal();
}
