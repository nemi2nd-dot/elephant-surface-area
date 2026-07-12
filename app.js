document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const heightSlider = document.getElementById('height');
    const heightNum = document.getElementById('height-num');
    const forefootSlider = document.getElementById('forefoot');
    const forefootNum = document.getElementById('forefoot-num');
    
    const resultArea = document.getElementById('result-area');
    
    const statH = document.getElementById('stat-h');
    const statF = document.getElementById('stat-f');

    // 計算関数 (シュリクマー公式)
    function calculateSurfaceArea(height, forefoot) {
        const area = -8.245 + (6.807 * height) + (7.073 * forefoot);
        return Math.max(0, area);
    }

    // UIの同期と計算アップデート
    function updateValues(source) {
        let height, forefoot;

        if (source === 'slider') {
            height = parseFloat(heightSlider.value);
            forefoot = parseFloat(forefootSlider.value);
            // 数値入力欄をスライダーと同期
            heightNum.value = height.toFixed(2);
            forefootNum.value = forefoot.toFixed(2);
        } else {
            height = parseFloat(heightNum.value) || 2.50;
            forefoot = parseFloat(forefootNum.value) || 1.20;
            
            // 許容範囲内にクランプ
            height = Math.max(1.50, Math.min(3.50, height));
            forefoot = Math.max(0.80, Math.min(2.00, forefoot));

            // スライダーを数値入力欄と同期
            heightSlider.value = height;
            forefootSlider.value = forefoot;
        }

        // 下部ステータスの同期
        statH.textContent = `${height.toFixed(2)}m`;
        statF.textContent = `${forefoot.toFixed(2)}m`;

        // 体表面積の計算と表示
        const surfaceArea = calculateSurfaceArea(height, forefoot);
        
        // 数値カウンターアニメーション
        animateValue(resultArea, parseFloat(resultArea.textContent) || 0, surfaceArea, 300);
    }

    // 数値が変化した際の滑らかなイージングアニメーション
    function animateValue(obj, start, end, duration) {
        if (isNaN(start)) start = 0;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            const easeProgress = 1 - Math.pow(1 - progress, 3); // ease-out
            const current = easeProgress * (end - start) + start;
            obj.textContent = current.toFixed(2);
            if (progress < 1) {
                window.requestAnimationFrame(step);
            }
        };
        window.requestAnimationFrame(step);
    }

    // イベントリスナー登録 (スライダー変更時)
    heightSlider.addEventListener('input', () => updateValues('slider'));
    forefootSlider.addEventListener('input', () => updateValues('slider'));

    // イベントリスナー登録 (数値入力欄変更時)
    heightNum.addEventListener('input', () => updateValues('number'));
    forefootNum.addEventListener('input', () => updateValues('number'));

    // 初期実行
    updateValues('slider');
});
