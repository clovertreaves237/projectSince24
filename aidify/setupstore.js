/* ===========================
   AIDIFY — Setup Store (minimal)
   Tech: HTML/CSS/JS (no deps)
   Persistent state via localStorage
=========================== */

const LS = { store: "aidify.store" };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

(function initSetup(){
  const imgInput = document.getElementById("storeImage");
  const preview = document.getElementById("storeImagePreview");
  const tipBox = document.getElementById('tipBox');
  const companyName = document.getElementById('companyName');
  const phone = document.getElementById('phone');
  const stepBars = [
    document.getElementById('stepBar1'),
    document.getElementById('stepBar2'),
    document.getElementById('stepBar3')
  ];

  if (imgInput) {
    imgInput.addEventListener("change", async () => {
      const file = imgInput.files?.[0];
      if (!file) return;
      const dataUrl = await fileToDataURL(file);
      preview.src = dataUrl;
      updateProgress();
      rotateTip();
    });
  }

  // Progress calculation: 3 segments
  function updateProgress(){
    const seg1 = companyName.value.trim().length > 1 ? 100 : 40; // started typing
    const seg2 = phone.value.trim().length > 5 ? 100 : (phone.value ? 60 : 20);
    const seg3 = preview && preview.src ? 100 : 20;
    const vals = [seg1, seg2, seg3];
    stepBars.forEach((bar,i)=>{ if (bar) bar.style.width = vals[i] + '%'; });
  }

  [companyName, phone].forEach(el=> el && el.addEventListener('input', ()=>{ updateProgress(); rotateTip(); }));
  updateProgress();

  const tips = [
    'Pro tip: Upload your logo to make your shop unforgettable.',
    'Did you know? Stores with clear names get more visits.',
    'Adding a short description helps buyers trust your brand.',
    'You can always change these later from your dashboard.'
  ];
  let tipIdx = 0;
  function rotateTip(){
    if (!tipBox) return;
    tipIdx = (tipIdx+1) % tips.length;
    tipBox.textContent = tips[tipIdx];
  }

  const form = document.getElementById("setupForm");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const store = {
        companyName: document.getElementById("companyName").value.trim(),
        countryCode: document.getElementById("countryCode").value,
        phone: document.getElementById("phone").value.trim(),
        types: [...document.querySelectorAll("input[name='types']:checked")].map(i=>i.value),
        storeDesc: document.getElementById("storeDesc").value.trim(),
        image: preview?.src || null
      };
      write(LS.store, store);
      // Redirect to sellers store page
      window.location.href = "sellersStore.html#\/dashboard";
    });
  }

  function fileToDataURL(file){
    return new Promise((res, rej)=>{
      const reader = new FileReader();
      reader.onload = () => res(reader.result);
      reader.onerror = rej;
      reader.readAsDataURL(file);
    });
  }
})();
