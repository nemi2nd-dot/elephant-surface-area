document.addEventListener('DOMContentLoaded', () => {
    // Web Audio APIのコンテキスト遅延生成用変数
    let audioCtx = null;

    // === 1. データ定義（5つのタブの情報と数式） ===
    const tabConfigs = {
        elephant: {
            title: "推定される体表面積",
            unit: "m²",
            image: "elephant.png",
            inputTitle: "体格パラメータの設定",
            inputDesc: "数値を指定してください。インドゾウの体表面積がリアルタイムで算出されます。",
            infoTitle: "シュリクマー関数とは？",
            infoDesc: "インドゾウの体表面積 \\(S\\) (\\(\\text{m}^2\\)) は、肩高 \\(H\\) (\\(\\text{m}\\)) と前足の周囲長 \\(F\\) (\\(\\text{m}\\)) から高精度に推定されます。2002年イグノーベル数学賞受賞。",
            formula: "\\[S = -8.245 + 6.807(H) + 7.073(F)\\]",
            note: "※ 本計算式は K.P. Sreekumar & G. Nirmalan (1990) の研究成果に基づいています。<a href='https://pubmed.ncbi.nlm.nih.gov/2316192/' target='_blank' rel='noopener noreferrer' class='paper-link'>[論文リンク]</a>",
            params: [
                { id: "height", label: "肩高 (H)", min: 1.50, max: 3.50, step: 0.05, value: 2.50, unit: "m", colorClass: "param-color-green" },
                { id: "forefoot", label: "前足の周囲 (F)", min: 0.80, max: 2.00, step: 0.05, value: 1.20, unit: "m", colorClass: "param-color-gold" }
            ],
            calc: (vals) => {
                const H = vals.height;
                const F = vals.forefoot;
                return -8.245 + (6.807 * H) + (7.073 * F);
            }
        },
        'whale-shark': {
            title: "推定される体重",
            unit: "kg",
            image: "whale_shark.png",
            inputTitle: "全長の設定",
            inputDesc: "ジンベエザメの全長を指定すると、過去の回帰データから体重を推定します。",
            infoTitle: "ジンベエザメ体重推測公式とは？",
            infoDesc: "ジンベエザメの体重 \\(W\\) (\\(\\text{kg}\\)) を全長 \\(L\\) (\\(\\text{m}\\)) から算出するべき乗則モデル。美ら海水族館などの飼育データ等に適合する回帰係数を使用しています。",
            formula: "\\[W = 10.51 \\times L^{2.04}\\]",
            note: "※ 軟骨魚類の標準成長アロメトリー式 \\(W = aL^b\\) を適用した実測回帰式です。",
            params: [
                { id: "length", label: "全長 (L)", min: 3.0, max: 15.0, step: 0.1, value: 7.0, unit: "m", colorClass: "param-color-blue" }
            ],
            calc: (vals) => {
                const L = vals.length;
                return 10.51 * Math.pow(L, 2.04);
            }
        },
        cow: {
            title: "推定される体重",
            unit: "kg",
            image: "cow.png",
            inputTitle: "胸囲の設定",
            inputDesc: "牛の胸囲（肩甲骨の後ろ側を巻尺で測った長さ）を指定してください。",
            infoTitle: "清水の公式とは？",
            infoDesc: "畜産現場において体重計がない場合でも、メジャー（巻尺）1本で牛の重さを概算できる実用的な公式です。",
            formula: "\\[W = \\frac{\\text{胸囲}^3}{11000}\\]",
            note: "※ 胸囲の単位はセンチメートル (\\(\\text{cm}\\)) です。和牛や乳牛の簡易判定ツールとして広く親しまれています。",
            params: [
                { id: "girth", label: "胸囲 (Girth)", min: 100.0, max: 240.0, step: 1.0, value: 180.0, unit: "cm", colorClass: "param-color-green" }
            ],
            calc: (vals) => {
                const G = vals.girth;
                return Math.pow(G, 3) / 11000;
            }
        },
        dog: {
            title: "換算された人間年齢",
            unit: "歳",
            image: "dog.png",
            inputTitle: "犬の年齢設定",
            inputDesc: "愛犬の年齢を指定してください（1歳以上を対象としています）。",
            infoTitle: "DNAメチル化老化度（DNA時計）式",
            infoDesc: "2020年にCell Systems誌に掲載された最新数式。従来の「1年＝7年」説を覆し、遺伝子の老化を正確に翻訳した自然対数モデルです。",
            formula: "\\[\\text{人間年齢} = 16 \\times \\ln(\\text{犬の年齢}) + 31\\]",
            note: "※ 本計算式は、UCサンディエゴ校の Tina Wang らの研究グループ (2020) の論文に基づいています。<a href='https://pubmed.ncbi.nlm.nih.gov/32619548/' target='_blank' rel='noopener noreferrer' class='paper-link'>[論文リンク]</a>",
            params: [
                { id: "dogAge", label: "犬の実年齢", min: 1.0, max: 20.0, step: 0.5, value: 3.0, unit: "歳", colorClass: "param-color-red" }
            ],
            calc: (vals) => {
                const A = vals.dogAge;
                if (A <= 0) return 0;
                return 16 * Math.log(A) + 31;
            }
        },
        chips: {
            title: "サクサク感スコア",
            unit: "pt",
            image: "chips.png",
            inputTitle: "音響心理特性の設定",
            inputDesc: "ポテトチップス等を噛み砕いた時の音の大きさ、周波数、音の余韻を設定します。",
            infoTitle: "ポテチの「サクサク感」評価数式",
            infoDesc: "オックスフォード大学の Charles Spence 教授らが証明した、聴覚と歯ごたえの認知科学。特定の音響成分を強めることで新鮮さを錯覚します。2008年イグノーベル栄養学賞受賞。",
            formula: "\\[S = 1.2 \\cdot \\log(E) + 0.8 \\cdot f_{\\text{peak}} - 0.5 \\cdot \\Delta t\\]",
            note: "※ 音圧レベル \\(E\\) (エネルギー)、高音側のピーク周波数 \\(f\\) 、減衰の速さ \\(\\Delta t\\) を変数とした概念シミュレーターです。<a href='https://www.sciencedirect.com/science/article/pii/S095032930400085X' target='_blank' rel='noopener noreferrer' class='paper-link'>[論文リンク]</a>",
            params: [
                { id: "energy", label: "咀嚼音のエネルギー (E)", min: 10.0, max: 100.0, step: 5.0, value: 70.0, unit: "dB", colorClass: "param-color-green" },
                { id: "fpeak", label: "高周波ピーク (f_peak)", min: 1.0, max: 8.0, step: 0.5, value: 4.5, unit: "kHz", colorClass: "param-color-orange" },
                { id: "decay", label: "音の減衰時間 (Δt)", min: 0.05, max: 1.00, step: 0.05, value: 0.20, unit: "秒", colorClass: "param-color-blue" }
            ],
            calc: (vals) => {
                const E = vals.energy;
                const F = vals.fpeak;
                const T = vals.decay;
                return 1.2 * Math.log10(E) + 0.8 * F - 0.5 * T;
            },
            hasSound: true // 音声合成機能フラグ
        }
    };

    let currentTab = 'elephant';
    let inputValues = {};

    // === 2. DOM要素の取得 ===
    const tabButtons = document.querySelectorAll('.tab-btn');
    
    const resultTitle = document.getElementById('result-title');
    const resultArea = document.getElementById('result-area');
    const resultUnit = document.getElementById('result-unit');
    
    const elephantImg = document.getElementById('elephant-img');
    const statsContainer = document.getElementById('visualizer-stats-container');
    const soundControlContainer = document.getElementById('sound-control-container');
    const playSoundBtn = document.getElementById('playSoundBtn');
    
    const panelInputTitle = document.getElementById('panel-input-title');
    const panelInputDesc = document.getElementById('panel-input-desc');
    const inputsContainer = document.getElementById('dynamic-inputs-container');
    
    const infoTitle = document.getElementById('info-title');
    const infoDescription = document.getElementById('info-description');
    const infoFormula = document.getElementById('info-formula');
    const infoNote = document.getElementById('info-note');

    // === 3. タブの初期化と切り替え処理 ===
    function initTab(tabKey) {
        currentTab = tabKey;
        const config = tabConfigs[tabKey];
        
        // テキストと画像のセット
        resultTitle.textContent = config.title;
        resultUnit.textContent = config.unit;
        elephantImg.src = config.image;
        elephantImg.alt = tabKey;
        
        panelInputTitle.textContent = config.inputTitle;
        panelInputDesc.textContent = config.inputDesc;
        
        infoTitle.textContent = config.infoTitle;
        infoDescription.textContent = config.infoDesc;
        infoFormula.innerHTML = config.formula;
        infoNote.innerHTML = config.note;

        // MathJaxの再レンダリングをトリガー
        if (window.MathJax) {
            MathJax.typesetPromise([infoDescription, infoFormula, infoNote]).catch((err) => console.log(err));
        }

        // 初期入力値の設定
        inputValues = {};
        config.params.forEach(p => {
            inputValues[p.id] = p.value;
        });

        // 動的なコントロールUIの作成
        renderInputs(config.params);
        
        // 左パネルの統計と、試聴ボタンの表示切り替え
        renderStatsAndControls(config);

        // 計算結果の初期更新
        updateCalculation();
    }

    // 入力コントロール（スライダー & 数値入力）の動的描画
    function renderInputs(params) {
        inputsContainer.innerHTML = '';
        params.forEach(p => {
            const groupDiv = document.createElement('div');
            groupDiv.className = `input-group ${p.colorClass}`;

            groupDiv.innerHTML = `
                <div class="input-label-wrapper">
                    <label for="${p.id}">${p.label}</label>
                    <div class="input-number-wrapper">
                        <input type="number" id="${p.id}-num" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.value}" class="num-input">
                        <span class="unit-label">${p.unit}</span>
                    </div>
                </div>
                <input type="range" id="${p.id}" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.value}" aria-label="${p.label}">
                <div class="range-markers">
                    <span>${p.min.toFixed(p.step < 1 ? 2 : 0)}${p.unit}</span>
                    <span>${p.max.toFixed(p.step < 1 ? 2 : 0)}${p.unit}</span>
                </div>
            `;

            inputsContainer.appendChild(groupDiv);

            // イベントリスナーの適用（スライダーと数値入力の双方向バインディング）
            const slider = groupDiv.querySelector('input[type="range"]');
            const numInput = groupDiv.querySelector('.num-input');

            slider.addEventListener('input', () => {
                const val = parseFloat(slider.value);
                numInput.value = val.toFixed(p.step < 1 ? 2 : 0);
                inputValues[p.id] = val;
                updateCalculation();
                updateSingleStat(p.id, val, p.unit);
            });

            numInput.addEventListener('input', () => {
                let val = parseFloat(numInput.value) || p.min;
                val = Math.max(p.min, Math.min(p.max, val));
                slider.value = val;
                inputValues[p.id] = val;
                updateCalculation();
                updateSingleStat(p.id, val, p.unit);
            });
        });
    }

    // 左パネルの下部に表示する統計と音声コントロールの表示制御
    function renderStatsAndControls(config) {
        statsContainer.innerHTML = '';
        
        // 統計パラメータの描画
        config.params.forEach(p => {
            const statItem = document.createElement('div');
            statItem.className = 'stat-item';
            
            // 色クラスからドットの色を決定
            let dotColorClass = 'height-dot';
            if (p.colorClass.includes('gold')) dotColorClass = 'forefoot-dot';
            else if (p.colorClass.includes('blue')) dotColorClass = 'height-dot';
            else if (p.colorClass.includes('red')) dotColorClass = 'forefoot-dot';
            else if (p.colorClass.includes('orange')) dotColorClass = 'forefoot-dot';

            statItem.innerHTML = `
                <span class="stat-dot ${dotColorClass}"></span>
                <span>${p.label.split(' ')[0]}: <strong id="stat-${p.id}">${p.value.toFixed(p.step < 1 ? 2 : 0)}${p.unit}</strong></span>
            `;
            statsContainer.appendChild(statItem);
        });

        // サウンド再生機能がある場合のみ、静的コンテナの「試聴ボタン」を表示する
        if (config.hasSound) {
            soundControlContainer.style.display = 'flex';
        } else {
            soundControlContainer.style.display = 'none';
        }
    }

    // 単一統計データの同期
    function updateSingleStat(id, val, unit) {
        const statEl = document.getElementById(`stat-${id}`);
        if (statEl) {
            const decimals = (val % 1 === 0 && val > 10) ? 0 : 2;
            statEl.textContent = `${val.toFixed(decimals)}${unit}`;
        }
    }

    // 計算を実行し結果を滑らかに更新
    function updateCalculation() {
        const config = tabConfigs[currentTab];
        const result = config.calc(inputValues);
        
        animateValue(resultArea, parseFloat(resultArea.textContent) || 0, result, 300);
    }

    // イージング付き数値アニメーション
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

    // === 5. Web Audio API によるリアルな「サクサク（ポテトチップス咀嚼音）」の物理合成 ===
    function playCrispySound() {
        // AudioContextの初期化
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        const energy = inputValues.energy || 70; // dB
        const fpeak = inputValues.fpeak || 4.5;   // kHz
        const decay = inputValues.decay || 0.2;   // 秒

        // 基準ゲイン値の算出（最小限歪まずに聞こえる値）
        const baseGainVal = Math.pow(10, (energy - 100) / 20) * 0.8;

        // --- 物理モデルパート1: 微小クリック音の高密度連鎖（気泡・破裂インパルス） ---
        // ポテトチップスを噛んだ瞬間の微細組織の連続破壊音を再現（非常にリアルなサクサク感の決め手）
        const clickCount = 35 + Math.floor(Math.random() * 25); // クリック発生回数を大幅増加
        const now = audioCtx.currentTime;

        for (let i = 0; i < clickCount; i++) {
            // 音がフェードアウトするにつれてクリックの発生確率・遅延時間を散布させる
            // 咀嚼開始（0.0〜0.06秒）に最も破裂インパルスが集中する
            const relativeTime = Math.pow(Math.random(), 2.2) * (decay * 0.7);
            const triggerTime = now + relativeTime;

            const clickOsc = audioCtx.createOscillator();
            const clickGain = audioCtx.createGain();
            const clickFilter = audioCtx.createBiquadFilter();

            // 超短インパルス用波形
            clickOsc.type = 'triangle'; 
            
            // ピーク周波数（f_peak）の値を中心に、高域共振をばらつかせる（5kHz〜11kHzの範囲）
            const targetFreq = (fpeak * 1000) * (0.85 + Math.random() * 0.7);
            clickOsc.frequency.setValueAtTime(targetFreq, triggerTime);

            // 音量エンベロープ（瞬間的に立ち上がり、数ミリ秒で消える極小の破断音）
            clickGain.gain.setValueAtTime(0, triggerTime);
            clickGain.gain.linearRampToValueAtTime(baseGainVal * (0.8 + Math.random() * 1.5), triggerTime + 0.001);
            clickGain.gain.exponentialRampToValueAtTime(0.0001, triggerTime + 0.004 + (Math.random() * 0.008));

            // ハイパスフィルター（低周波を除去してカサカサした乾燥度を最大化）
            clickFilter.type = 'highpass';
            clickFilter.frequency.setValueAtTime(3000 + Math.random() * 1500, triggerTime);
            clickFilter.Q.setValueAtTime(3.0, triggerTime);

            // 接続
            clickOsc.connect(clickFilter);
            clickFilter.connect(clickGain);
            clickGain.connect(audioCtx.destination);

            // トリガー
            clickOsc.start(triggerTime);
            clickOsc.stop(triggerTime + 0.03);
        }

        // --- 物理モデルパート2: ザラッとした擦れ音（ピンクノイズのAM変調） ---
        // ポテトチップスが口の中で砕けて擦れ合う「ザリッ」とした質感の再現
        const bufferSize = audioCtx.sampleRate * decay;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const bufferData = noiseBuffer.getChannelData(0);

        // ピンクノイズ様の低域減衰フィルタリングを施したノイズ波形の生成
        let b0, b1, b2, b3, b4, b5, b6;
        b0 = b1 = b2 = b3 = b4 = b5 = b6 = 0.0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            // 1/fノイズ（ピンクノイズ）の近似生成
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            b3 = 0.86650 * b3 + white * 0.3104856;
            b4 = 0.55000 * b4 + white * 0.5329522;
            b5 = -0.7616 * b5 - white * 0.0168980;
            const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
            b6 = white * 0.115926;
            
            // さらに不規則な振幅変調（AM）をかけ「擦れる不均一さ」を付与
            const modulation = 0.5 + 0.5 * Math.sin(i * 0.01) * Math.sin(i * 0.0033);
            bufferData[i] = pink * 0.11 * modulation;
        }

        const noiseSource = audioCtx.createBufferSource();
        noiseSource.buffer = noiseBuffer;

        // ノイズのエンベロープ
        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(baseGainVal * 0.3, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + decay);

        // ノイズ用のイコライジング（カサカサ感の強調）
        const noiseFilter = audioCtx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        // f_peakの数値に応じてノイズの強調周波数もシフト
        noiseFilter.frequency.setValueAtTime(fpeak * 1000, now);
        noiseFilter.Q.setValueAtTime(1.5, now);

        noiseSource.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);

        noiseSource.start(now);
        noiseSource.stop(now + decay);
    }

    // === 6. イベントハンドラーの登録 ===
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            initTab(btn.dataset.tab);
        });
    });

    // 試聴ボタンのクリックイベント（静的ボタンへのバインディング）
    if (playSoundBtn) {
        playSoundBtn.addEventListener('click', playCrispySound);
    }

    // 初期起動
    initTab('elephant');
});
