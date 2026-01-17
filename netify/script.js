document.addEventListener('DOMContentLoaded', () => {
    // --- Matrix Rain Effect ---
    const canvas = document.getElementById('matrix-bg');
    const ctx = canvas.getContext('2d');

    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = "10"; // Binary rain
    const fontSize = 14;
    const columns = canvas.width / fontSize;
    const drops = [];

    // Initialize drops
    for (let i = 0; i < columns; i++) {
        drops[i] = 1;
    }

    function drawMatrix() {
        // Semi-transparent black to create trail effect
        ctx.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "#0F0"; // Green text
        ctx.font = fontSize + "px monospace";

        for (let i = 0; i < drops.length; i++) {
            const text = chars.charAt(Math.floor(Math.random() * chars.length));
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);

            // Reset drop to top randomly
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    setInterval(drawMatrix, 33);


    // --- UI Interactions ---
    const rangeInput = document.getElementById('satisfaction');
    const rangeVal = document.getElementById('rating-val');

    rangeInput.addEventListener('input', (e) => {
        rangeVal.innerText = e.target.value + "%";
    });

    // --- Form Handling ---
    const form = document.getElementById('hacker-form');
    const statusConsole = document.getElementById('status-console');
    const progressSpan = document.getElementById('progress');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // UI Feedback
        statusConsole.classList.remove('hidden');
        const originalBtnText = form.querySelector('.btn-text').innerText;
        form.querySelector('.btn-text').innerText = "ENCRYPTING...";

        // Simulate "Upload" progress
        let percent = 0;
        const progressInterval = setInterval(() => {
            if (percent < 90) {
                percent += Math.floor(Math.random() * 10);
                progressSpan.innerText = percent + "%";
            }
        }, 300);

        // Gather Data
        const formData = new FormData(form);
        // Convert to JSON object for Netlify Function compatibility if needed, 
        // though standard FormData is also fine depending on backend.
        // We will send as JSON.
        const data = Object.fromEntries(formData.entries());
        data.secret = form.querySelector('#secret').checked; // manually handle checkbox

        try {
            // NOTE: This points to the Netlify Function we will create
            const response = await fetch('/.netlify/functions/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            clearInterval(progressInterval);
            progressSpan.innerText = "100%";

            if (response.ok) {
                const result = await response.json();
                statusConsole.innerHTML += `<br>> [SUCCESS] ${result.message}`;
                statusConsole.innerHTML += `<br>> SERVER_RESPONSE: ${result.db_status || 'Data Stored'}`;
                form.reset();
            } else {
                throw new Error('Server rejected connection');
            }
        } catch (error) {
            clearInterval(progressInterval);
            console.error(error);
            statusConsole.innerHTML += `<br>> [ERROR] CONNECTION FAILED: ${error.message}`;
            statusConsole.innerHTML += `<br>> TRY_AGAIN_LATER`;
        } finally {
            form.querySelector('.btn-text').innerText = originalBtnText;
        }
    });
});
