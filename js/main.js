// [초기화 버전] 언어 선택 UI 전용 스크립트 (모든 텍스트 한국어화)
document.addEventListener('DOMContentLoaded', () => {
    // 1. 헤더 스크롤 효과
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (header) {
            header.style.background = window.scrollY > 50 ? 'rgba(255, 255, 255, 0.95)' : 'rgba(255, 255, 255, 0.85)';
            header.style.boxShadow = window.scrollY > 50 ? '0 10px 15px -3px rgba(0, 0, 0, 0.1)' : 'none';
        }
    });

    // 2. 언어 선택 UI 관리
    const navActions = document.querySelector('.nav-actions');
    const langBtn = document.createElement('button');
    langBtn.className = 'btn lang-trigger';
    langBtn.style.background = 'transparent';
    langBtn.innerHTML = `
        <img src="https://flagcdn.com/w40/kr.png" style="width:20px; border-radius:2px; margin-right:8px;">
        <span style="font-weight:700; color:var(--primary);">한국어</span> 
        <i class="fas fa-chevron-down" style="font-size:0.7rem;"></i>
    `;
    if (navActions) navActions.appendChild(langBtn);

    const createLangModal = () => {
        const modalHTML = `
            <div class="modal-overlay" id="langModal">
                <div class="modal-content">
                    <span class="modal-close" id="closeModal">&times;</span>
                    <h2 class="modal-title">번역을 도와드릴 언어를 선택해주세요</h2>
                    <div class="lang-tabs">
                        <div class="lang-tab active" data-tab="europe">유럽</div>
                        <div class="lang-tab" data-tab="america">아메리카</div>
                        <div class="lang-tab" data-tab="asia">아시아 + 태평양</div>
                    </div>
                    <div class="lang-grid active" id="europe">
                        <div class="lang-item" data-lang="en" data-name="영어"><img src="https://flagcdn.com/w40/gb.png" class="flag"> <span class="country">영국 (English)</span></div>
                        <div class="lang-item" data-lang="de" data-name="독일어"><img src="https://flagcdn.com/w40/de.png" class="flag"> <span class="country">독일 (Deutsch)</span></div>
                    </div>
                    <div class="lang-grid" id="america">
                        <div class="lang-item" data-lang="en" data-name="영어"><img src="https://flagcdn.com/w40/us.png" class="flag"> <span class="country">미국 (English)</span></div>
                    </div>
                    <div class="lang-grid" id="asia">
                        <div class="lang-item selected" data-lang="ko" data-name="한국어"><img src="https://flagcdn.com/w40/kr.png" class="flag"> <span class="country">한국 (한국어)</span></div>
                        <div class="lang-item" data-lang="ja" data-name="일본어"><img src="https://flagcdn.com/w40/jp.png" class="flag"> <span class="country">일본 (日本語)</span></div>
                    </div>
                </div>
            </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        
        const modal = document.getElementById('langModal');
        const tabs = document.querySelectorAll('.lang-tab');
        const grids = document.querySelectorAll('.lang-grid');

        tabs.forEach(t => t.onclick = () => {
            tabs.forEach(btn => btn.classList.remove('active'));
            grids.forEach(g => g.classList.remove('active'));
            t.classList.add('active');
            document.getElementById(t.dataset.tab).classList.add('active');
        });

        document.querySelectorAll('.lang-item').forEach(item => item.onclick = () => {
            const langName = item.getAttribute('data-name');
            const flag = item.querySelector('img').src;
            
            langBtn.innerHTML = `
                <img src="${flag}" style="width:20px; border-radius:2px; margin-right:8px;">
                <span style="font-weight:700; color:var(--primary);">${langName}</span> 
                <i class="fas fa-chevron-down" style="font-size:0.7rem;"></i>
            `;
            modal.style.display = 'none';
        });

        document.getElementById('closeModal').onclick = () => modal.style.display = 'none';
        window.onclick = (e) => { if (e.target == modal) modal.style.display = 'none'; };
        langBtn.onclick = () => modal.style.display = 'flex';
    };

    createLangModal();
});
