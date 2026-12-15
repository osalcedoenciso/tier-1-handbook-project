document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const sections = document.querySelectorAll('.searchable');
    const noResults = document.getElementById('noResults');
    const themeToggle = document.getElementById('themeToggle');
    const backToTopBtn = document.getElementById('backToTop');
    const mainContent = document.getElementById('mainContent');

    const currentTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', currentTheme);
    themeToggle.textContent = currentTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        let theme = document.documentElement.getAttribute('data-theme');
        let newTheme = theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });

    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
            e.preventDefault();
            searchInput.focus();
        }
        if (e.key === '/' && document.activeElement !== searchInput) {
            e.preventDefault();
            searchInput.focus();
        }
    });

    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const textToCopy = btn.nextElementSibling.innerText;
            navigator.clipboard.writeText(textToCopy).then(() => {
                const originalText = btn.innerHTML;
                btn.innerHTML = '✅ Copied!';
                btn.classList.add('copied');
                setTimeout(() => {
                    btn.innerHTML = originalText;
                    btn.classList.remove('copied');
                }, 2000);
            });
        });
    });

    const observerOptions = {
        root: mainContent,
        rootMargin: '0px 0px -70% 0px',
        threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                document.querySelectorAll('.toc a').forEach(a => a.classList.remove('active'));
                const id = entry.target.getAttribute('id');
                const navLink = document.querySelector(`.toc a[href="#${id}"]`);
                if (navLink) navLink.classList.add('active');
            }
        });
    }, observerOptions);

    sections.forEach(sec => observer.observe(sec));

    mainContent.addEventListener('scroll', () => {
        if (mainContent.scrollTop > 300) {
            backToTopBtn.style.display = "block";
        } else {
            backToTopBtn.style.display = "none";
        }
    });

    backToTopBtn.addEventListener('click', () => {
        mainContent.scrollTo({ top: 0, behavior: 'smooth' });
    });

    function escapeRegExp(string) { return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

    function removeHighlights(container) {
        const marks = container.querySelectorAll('mark.highlight');
        marks.forEach(mark => {
            const parent = mark.parentNode;
            parent.replaceChild(document.createTextNode(mark.textContent), mark);
            parent.normalize();
        });
    }

    function highlightText(node, query) {
        if (!query) return;
        const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
        const textNodes = [];
        
        const walk = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, null, false);
        let n;
        while(n = walk.nextNode()) {
            if(n.parentNode.nodeName !== 'MARK' && n.parentNode.nodeName !== 'SCRIPT' && n.parentNode.nodeName !== 'STYLE') {
                textNodes.push(n);
            }
        }
        
        textNodes.forEach(textNode => {
            if(regex.test(textNode.nodeValue)) {
                const span = document.createElement('span');
                span.innerHTML = textNode.nodeValue.replace(regex, '<mark class="highlight">$1</mark>');
                while(span.firstChild) {
                    textNode.parentNode.insertBefore(span.firstChild, textNode);
                }
                textNode.parentNode.removeChild(textNode);
            }
        });
    }

    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();
        let hasVisibleSection = false;
        
        removeHighlights(document.getElementById('handbookContent'));

        sections.forEach(section => {
            const text = section.innerText.toLowerCase();
            if (query === '' || text.includes(query)) {
                section.classList.remove('hidden');
                hasVisibleSection = true;
                
                if (query !== '') {
                    section.querySelectorAll('details').forEach(detail => {
                        if (detail.innerText.toLowerCase().includes(query)) {
                            detail.setAttribute('open', '');
                        }
                    });
                    highlightText(section, query);
                } else {
                    section.querySelectorAll('details').forEach(detail => detail.removeAttribute('open'));
                }
            } else {
                section.classList.add('hidden');
            }
        });

        noResults.style.display = (hasVisibleSection || query === '') ? 'none' : 'block';
    });

    document.querySelectorAll('.toc a').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                if(searchInput.value !== '') {
                    searchInput.value = '';
                    searchInput.dispatchEvent(new Event('input'));
                }
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
});