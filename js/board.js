// [Cloud Firebase Engine] AI-ROBO 실시간 커뮤니티
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, collection, addDoc, getDoc, updateDoc, deleteDoc, doc, query, orderBy, serverTimestamp, onSnapshot, increment, getDocs } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCzPz7nz7_lsYrsUfr6CAkhobLG858TcAo",
  authDomain: "mycompany-65011.firebaseapp.com",
  projectId: "mycompany-65011",
  storageBucket: "mycompany-65011.firebasestorage.app",
  messagingSenderId: "959256612746",
  appId: "1:959256612746:web:ca1694fbc6f5339f28c273",
  measurementId: "G-YL43VCN14F"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const MASTER_KEY = "admin1234";

// 기존 App 객체에 파이어베이스 로직 이식
Object.assign(window.App, {
    currentId: null,

    // 실시간 목록 렌더링
    init: () => {
        const listBody = document.getElementById('boardListBody');
        if (!listBody) return;

        const q = query(collection(db, "Free_Board"), orderBy("createdAt", "desc"));
        onSnapshot(q, async (snap) => {
            listBody.innerHTML = '';
            let idx = snap.size;
            if (snap.empty) {
                listBody.innerHTML = '<tr><td colspan="4" style="text-align:center; padding:100px;">작성된 글이 없습니다.</td></tr>';
                return;
            }

            for(const d of snap.docs) {
                const data = d.data();
                const id = d.id;
                const date = data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString() : '..';
                
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="text-align:center; color:#94a3b8;">${idx--}</td>
                    <td>
                        <span style="font-weight:700; color:#1e293b;">${data.title}</span>
                        <span id="list-cmt-${id}" class="badge-cmt"></span>
                        ${data.likes > 0 ? `<span class="badge-like"><i class="fas fa-thumbs-up"></i> ${data.likes}</span>` : ''}
                    </td>
                    <td style="text-align:center; font-weight:600; color:#475569;">${data.author}</td>
                    <td style="text-align:center; color:#94a3b8; font-size:0.85rem;">${date}</td>
                `;
                tr.onclick = () => window.App.openView(id);
                listBody.appendChild(tr);

                // 댓글 수 비동기 표시
                getDocs(collection(db, "Free_Board", id, "comments")).then(cSnap => {
                    const badge = document.getElementById(`list-cmt-${id}`);
                    if (cSnap.size > 0) badge.innerText = cSnap.size;
                    else badge.style.display = 'none';
                });
            }
        });

        window.App.bindEvents();
    },

    // 상세보기
    openView: async (id) => {
        window.App.currentId = id;
        const s = await getDoc(doc(db, "Free_Board", id));
        if (s.exists()) {
            const d = s.data();
            document.getElementById('vTitle').innerText = d.title;
            document.getElementById('vAuthor').innerText = d.author;
            document.getElementById('vDate').innerText = d.createdAt ? new Date(d.createdAt.seconds * 1000).toLocaleString() : '방금 전';
            document.getElementById('vContent').innerText = d.content;
            document.getElementById('vLikes').innerText = d.likes || 0;
            
            document.getElementById('viewModal').classList.add('active');
            window.App.renderComments(id);
        }
    },

    // 실시간 댓글 렌더링
    renderComments: (postId) => {
        const q = query(collection(db, "Free_Board", postId, "comments"), orderBy("createdAt", "asc"));
        onSnapshot(q, (snap) => {
            const box = document.getElementById('cmtList');
            box.innerHTML = '';
            document.getElementById('vCmtCount').innerText = snap.size;
            snap.forEach(d => {
                const c = d.data();
                box.innerHTML += `
                    <div class="comment-item">
                        <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                            <span style="font-weight:700; color:#0066ff;">${c.author}</span>
                            <span style="color:#94a3b8; font-size:0.75rem;">${c.createdAt ? new Date(c.createdAt.seconds * 1000).toLocaleString() : ''}</span>
                        </div>
                        <div style="font-size:0.95rem;">${c.content}</div>
                    </div>`;
            });
        });
    },

    // 추천 (1인 1회 로컬 기록 병행)
    handleLike: async () => {
        const voted = JSON.parse(localStorage.getItem('ROBO_VOTED') || '{}');
        if (voted[window.App.currentId]) { alert('이미 추천하셨습니다.'); return; }

        await updateDoc(doc(db, "Free_Board", window.App.currentId), { likes: increment(1) });
        voted[window.App.currentId] = true;
        localStorage.setItem('ROBO_VOTED', JSON.stringify(voted));
        document.getElementById('vLikes').innerText = parseInt(document.getElementById('vLikes').innerText) + 1;
    },

    // 수정 처리
    handleEdit: async () => {
        const pw = prompt('비밀번호를 입력하세요:');
        const s = await getDoc(doc(db, "Free_Board", window.App.currentId));
        if (s.data().password === pw || pw === MASTER_KEY) {
            const d = s.data();
            document.getElementById('postId').value = window.App.currentId;
            document.getElementById('pAuthor').value = d.author;
            document.getElementById('pTitle').value = d.title;
            document.getElementById('pContent').value = d.content;
            document.getElementById('pPassword').value = d.password;
            document.getElementById('modalTitle').innerText = '게시글 수정하기';
            window.App.close();
            document.getElementById('writeModal').classList.add('active');
        } else alert('비밀번호가 틀렸습니다.');
    },

    // 삭제 처리
    handleDelete: async () => {
        const pw = prompt('삭제를 위해 비밀번호를 입력해주세요:');
        const s = await getDoc(doc(db, "Free_Board", window.App.currentId));
        if (s.data().password === pw || pw === MASTER_KEY) {
            if (confirm('정말로 삭제하시겠습니까?')) {
                await deleteDoc(doc(db, "Free_Board", window.App.currentId));
                window.App.close();
            }
        } else alert('비밀번호가 틀렸습니다.');
    },

    // 이벤트 바인딩
    bindEvents: () => {
        document.getElementById('boardForm').onsubmit = async (e) => {
            e.preventDefault();
            const id = document.getElementById('postId').value;
            const data = {
                author: document.getElementById('pAuthor').value,
                password: document.getElementById('pPassword').value,
                title: document.getElementById('pTitle').value,
                content: document.getElementById('pContent').value,
                updatedAt: serverTimestamp()
            };

            try {
                if (id) {
                    await updateDoc(doc(db, "Free_Board", id), data);
                    alert('성공적으로 수정되었습니다.');
                } else {
                    data.createdAt = serverTimestamp();
                    data.likes = 0;
                    await addDoc(collection(db, "Free_Board"), data);
                    alert('새 글이 등록되었습니다.');
                }
                window.App.close();
                e.target.reset();
            } catch(e) { alert('오류가 발생했습니다. Firestore 설정을 확인하세요.'); }
        };

        document.getElementById('cmtForm').onsubmit = async (e) => {
            e.preventDefault();
            await addDoc(collection(db, "Free_Board", window.App.currentId, "comments"), {
                author: document.getElementById('cAuthor').value,
                content: document.getElementById('cText').value,
                createdAt: serverTimestamp()
            });
            e.target.reset();
        };
    }
});

// 시작
window.addEventListener('DOMContentLoaded', () => {
    window.App.init();
});
