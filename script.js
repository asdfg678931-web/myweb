document.addEventListener("DOMContentLoaded", () => {
    /* 1. Scroll Fade-in Animation */
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("appear");
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll(".fade-in").forEach(el => observer.observe(el));

    /* 2. Smooth Scrolling */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const navHeight = document.querySelector('.navbar').offsetHeight;
                const offsetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: "smooth"
                });
            }
        });
    });

    /* 3. Form Submit Event (Community Q&A) */
    const qnaForm = document.getElementById("qnaForm");
    if (qnaForm) {
        qnaForm.addEventListener("submit", (e) => {
            e.preventDefault();
            alert("메시지가 성공적으로 전송되었습니다. 검토 후 빠른 시일 내에 연락드리겠습니다.");
            qnaForm.reset();
        });
    }

    /* 4. Mobile Menu Toggle Placeholder (Hamburger) */
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    if(hamburger) {
        hamburger.addEventListener('click', () => {
            if(navLinks.style.display === 'flex') {
                navLinks.style.display = 'none';
            } else {
                navLinks.style.display = 'flex';
                navLinks.style.flexDirection = 'column';
                navLinks.style.position = 'absolute';
                navLinks.style.top = '100%';
                navLinks.style.left = '0';
                navLinks.style.width = '100%';
                navLinks.style.backgroundColor = 'rgba(255, 255, 255, 0.98)';
                navLinks.style.padding = '1rem 0';
                navLinks.style.alignItems = 'center';
            }
        });
    }

    /* 5. Board CRUD Logic (LocalStorage) */
    const boardList = document.getElementById("boardList");
    if(boardList) {
        const boardModal = document.getElementById("boardModal");
        const btnWritePost = document.getElementById("btnWritePost");
        const btnCloseBoard = document.getElementById("btnCloseBoard");
        const btnCancelBoard = document.getElementById("btnCancelBoard");
        const boardForm = document.getElementById("boardForm");
        const postCountEl = document.getElementById("postCount");
        const boardModalTitle = document.getElementById("boardModalTitle");

        let posts = JSON.parse(localStorage.getItem("portfolio_board")) || [];

        function savePosts() { localStorage.setItem("portfolio_board", JSON.stringify(posts)); }

        function renderPosts() {
            boardList.innerHTML = "";
            let rootCount = posts.filter(p => !p.parentId).length;
            postCountEl.textContent = rootCount;

            if (posts.length === 0) {
                boardList.innerHTML = '<div class="empty-board"><i class="fas fa-comment-dots fa-3x" style="color:#ddd; margin-bottom:15px;"></i><br>아직 작성된 글이 없습니다. 첫 번째 글을 남겨주세요!</div>';
                return;
            }

            const rendered = [];
            posts.slice().reverse().forEach(post => {
                if (!post.parentId && !rendered.includes(post.id)) {
                    renderSinglePost(post, 0);
                    rendered.push(post.id);
                    // Order replies
                    posts.filter(p => p.parentId === post.id).sort((a,b)=>parseInt(a.id)-parseInt(b.id)).forEach(reply => {
                        renderSinglePost(reply, 1);
                        rendered.push(reply.id);
                    });
                }
            });
        }

        function renderSinglePost(post, depth) {
            const item = document.createElement("div");
            item.className = `board-item ${depth > 0 ? 'depth-1' : ''}`;
            const isReply = depth > 0;
            const icon = isReply ? '<i class="fas fa-reply fa-rotate-180" style="margin-right:12px; color:var(--accent-teal);"></i>' : '';

            item.innerHTML = `
                <div class="board-item-header">
                    <div>
                        ${icon}<span class="board-item-title">${post.title}</span>
                    </div>
                    <div class="board-item-meta">
                        <strong><i class="fas fa-user-circle"></i> ${post.author}</strong>
                        <span><i class="far fa-clock"></i> ${post.date}</span>
                    </div>
                </div>
                <div class="board-item-content">${post.content}</div>
                <div class="board-item-actions">
                    ${!isReply ? `<button class="btn-text btn-reply" data-id="${post.id}"><i class="fas fa-reply"></i> 답글</button>` : ''}
                    <button class="btn-text btn-edit" data-id="${post.id}"><i class="fas fa-edit"></i> 수정</button>
                    <button class="btn-text btn-delete" data-id="${post.id}"><i class="fas fa-trash-alt"></i> 삭제</button>
                </div>
            `;
            boardList.appendChild(item);
        }

        function openBoardModal(mode, id = null, parentId = null) {
            const titleGroup = document.getElementById("titleGroup");
            boardForm.reset();
            
            if (mode === "write") {
                boardModalTitle.textContent = "새 글 쓰기";
                document.getElementById("postId").value = "";
                document.getElementById("parentId").value = "";
                titleGroup.style.display = "block";
                document.getElementById("postTitle").required = true;
            } else if (mode === "reply") {
                boardModalTitle.textContent = "답글 달기";
                document.getElementById("postId").value = "";
                document.getElementById("parentId").value = parentId;
                titleGroup.style.display = "none";
                document.getElementById("postTitle").required = false;
            } else if (mode === "edit") {
                boardModalTitle.textContent = "글 수정하기";
                const post = posts.find(p => p.id === id);
                if (post) {
                    document.getElementById("postId").value = post.id;
                    document.getElementById("parentId").value = post.parentId || "";
                    document.getElementById("postAuthor").value = post.author;
                    document.getElementById("postContent").value = post.content;
                    if (post.parentId) {
                        titleGroup.style.display = "none";
                        document.getElementById("postTitle").required = false;
                    } else {
                        titleGroup.style.display = "block";
                        document.getElementById("postTitle").value = post.title;
                        document.getElementById("postTitle").required = true;
                    }
                }
            }
            boardModal.style.display = "flex";
            document.body.style.overflow = "hidden";
        }

        function closeBoardModal() {
            boardModal.style.display = "none";
            document.body.style.overflow = "auto";
        }

        btnWritePost.addEventListener("click", () => openBoardModal("write"));
        btnCloseBoard.addEventListener("click", closeBoardModal);
        btnCancelBoard.addEventListener("click", closeBoardModal);

        boardForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const postId = document.getElementById("postId").value;
            const parentId = document.getElementById("parentId").value;
            const author = document.getElementById("postAuthor").value;
            const password = document.getElementById("postPassword").value;
            const title = document.getElementById("postTitle").value || "RE: 답글입니다.";
            const content = document.getElementById("postContent").value;
            const now = new Date();
            const date = now.getFullYear() + '.' + String(now.getMonth()+1).padStart(2,'0') + '.' + String(now.getDate()).padStart(2,'0');

            if (postId) {
                const postIndex = posts.findIndex(p => p.id === postId);
                if (postIndex > -1) {
                    if (posts[postIndex].password !== password) {
                        alert("비밀번호가 일치하지 않습니다."); return;
                    }
                    posts[postIndex].author = author;
                    posts[postIndex].title = title;
                    posts[postIndex].content = content;
                }
            } else {
                posts.push({ id: Date.now().toString(), parentId: parentId || null, author, password, title, content, date });
            }
            savePosts(); renderPosts(); closeBoardModal();
        });

        boardList.addEventListener("click", (e) => {
            const btn = e.target.closest('button');
            if(!btn) return;
            const id = btn.getAttribute("data-id");
            if (btn.classList.contains("btn-reply")) openBoardModal("reply", null, id);
            else if (btn.classList.contains("btn-edit")) openBoardModal("edit", id);
            else if (btn.classList.contains("btn-delete")) {
                const postIndex = posts.findIndex(p => p.id === id);
                if (postIndex > -1) {
                    const inputPw = prompt("삭제하려면 게시글 작성 시 입력한 비밀번호를 입력해주세요.");
                    if (inputPw === null) return;
                    if (posts[postIndex].password === inputPw) {
                        posts.splice(postIndex, 1);
                        posts = posts.filter(p => p.parentId !== id); // remove replies too
                        savePosts(); renderPosts();
                        alert("성공적으로 삭제되었습니다.");
                    } else { alert("비밀번호가 일치하지 않습니다."); }
                }
            }
        });
        
        renderPosts();
    }
});
