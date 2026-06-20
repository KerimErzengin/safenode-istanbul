const terminalMetni = "[ SafeNode v1.0 ] — Kerim Erzengin Tarafından Tasarlanmıştır...";

function animateCounter(id, target) {
    const element = document.getElementById(id);
    if (!element) return;
    
    let current = 0;
    const duration = 2000;
    const start = performance.now();

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        current = Math.floor(progress * target);
        element.innerText = current.toLocaleString('tr-TR');
        
        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            element.innerText = target.toLocaleString('tr-TR');
        }
    };
    requestAnimationFrame(step);
}

function startLoading() {
    animateCounter("mahalle-count", 959);
    animateCounter("bina-count", 1165936);
    animateCounter("nufus-count", 15754053);

    let progress = 0;
    const horizontalFill = document.getElementById("horizontal-fill");
    
    const interval = setInterval(() => {
        progress += Math.random() * 2;
        
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(finishLoading, 1000);
        }
        
        if (horizontalFill) {
            horizontalFill.style.width = progress + "%";
        }
    }, 50);

    let i = 0;
    const terminalElement = document.getElementById("status-text");
    if (terminalElement) {
        terminalElement.innerText = "";
        terminalElement.style.whiteSpace = "pre";
        
        function typeWriterEffect() {
            if (i < terminalMetni.length) {
                terminalElement.innerText += terminalMetni.charAt(i);
                i++;
                setTimeout(typeWriterEffect, 35);
            }
        }
        typeWriterEffect();
    }
}

function finishLoading() {
    const loader = document.getElementById("loader-wrapper");
    const main = document.getElementById("main-content");
    
    if (loader) {
        loader.style.transition = "opacity 0.8s ease";
        loader.style.opacity = "0";
        
        setTimeout(() => {
            loader.style.display = "none";
            if (main) {
                main.style.display = "flex";
                main.style.opacity = "0";
                setTimeout(() => {
                    main.style.opacity = "1";
                    if (typeof initIstanbulMap === 'function') {
                        initIstanbulMap();
                    }
                }, 50);
            }
        }, 800);
    }
}

document.addEventListener("DOMContentLoaded", startLoading);
