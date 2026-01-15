/* === TAB SWITCHER === */
function switchTab(tabId) {
    const contents = document.querySelectorAll('.calc-content');
    contents.forEach(content => content.classList.remove('active'));

    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));

    document.getElementById(tabId).classList.add('active');
    
    buttons.forEach(btn => {
        if(btn.getAttribute('onclick').includes(tabId)) {
            btn.classList.add('active');
        }
    });
}

/* === INPUT FORMATTING (Adds Commas) === */
function formatCurrencyInput(input) {
    // 1. Get value and remove non-numbers
    let value = input.value.replace(/,/g, '');
    if (isNaN(value)) value = "";
    
    // 2. Format with commas
    if (value) {
        input.value = parseFloat(value).toLocaleString('en-US');
    }
}

/* === TOGGLES === */
function toggleDTI() {
    const box = document.getElementById('dti-info');
    box.style.display = (box.style.display === 'block') ? 'none' : 'block';
}

/* === MODAL LOGIC === */
function openModal() {
    document.getElementById('disclaimer-modal').style.display = 'flex';
}

function closeModal() {
    document.getElementById('disclaimer-modal').style.display = 'none';
}

window.onclick = function(event) {
    const modal = document.getElementById('disclaimer-modal');
    if (event.target == modal) {
        modal.style.display = "none";
    }
}

/* === CALCULATOR 1: AFFORDABILITY === */
function calculateAffordability() {
    // 1. Get Inputs (Remove commas before parsing)
    const rawIncome = document.getElementById('af-income').value.replace(/,/g, '');
    const rawDebts = document.getElementById('af-debts').value.replace(/,/g, '');
    const rawDown = document.getElementById('af-down').value.replace(/,/g, '');

    const annualIncome = parseFloat(rawIncome) || 0;
    const monthlyDebts = parseFloat(rawDebts) || 0;
    const downPayment = parseFloat(rawDown) || 0;
    
    // HARDCODED RATE (Hidden from user)
    const interestRate = 7.0; 

    if (annualIncome === 0) {
        alert("Please enter an annual income.");
        return;
    }

    const monthlyIncome = annualIncome / 12;

    // 2. Define Ratios
    // --- SCENARIO A: Conservative (28/36 Rule) ---
    const conservativeHousingCap = monthlyIncome * 0.28;
    const conservativeTotalCap = (monthlyIncome * 0.36) - monthlyDebts;
    
    // --- SCENARIO B: Max Potential (50% Hard Cap - FHA Style) ---
    const maxHousingCap = monthlyIncome * 0.31;
    const maxTotalCap = (monthlyIncome * 0.50) - monthlyDebts;

    // The Allowed Monthly Payment is the LOWER of the two caps
    const conservativePayment = Math.max(0, Math.min(conservativeHousingCap, conservativeTotalCap));
    const maxPayment = Math.max(0, Math.min(maxHousingCap, maxTotalCap));

    // 3. Convert Payment to Price
    const r = (interestRate / 100) / 12;
    const n = 360; 
    const mortgageFactor = (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    
    // Tax/Ins Factor (1.8% annual / 12)
    const taxInsFactor = 0.0015; 
    
    let conservativePrice = (conservativePayment + (downPayment * mortgageFactor)) / (mortgageFactor + taxInsFactor);
    let maxPrice = (maxPayment + (downPayment * mortgageFactor)) / (mortgageFactor + taxInsFactor);

    // 4. Format and Display Results
    const fmt = (num) => {
        return num <= 0 ? "$0" : "$" + Math.floor(num).toLocaleString();
    };

    document.getElementById('res-conservative').innerText = fmt(conservativePrice);
    document.getElementById('res-max').innerText = fmt(maxPrice);

    document.getElementById('af-result').classList.remove('hidden');
}

/* === RESET FUNCTION === */
function resetAffordability() {
    document.getElementById('af-income').value = '';
    document.getElementById('af-debts').value = '';
    document.getElementById('af-down').value = '';
    document.getElementById('af-result').classList.add('hidden');
}