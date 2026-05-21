// Aether Core Application Control
document.addEventListener("DOMContentLoaded", () => {
    // 1. Elements Selection
    const speakBtn = document.getElementById("speakBtn");
    const voiceSelect = document.getElementById("voiceSelect");
    const rateSlider = document.getElementById("rateSlider");
    const pitchSlider = document.getElementById("pitchSlider");
    const rateVal = document.getElementById("rateVal");
    const pitchVal = document.getElementById("pitchVal");
    
    const speechText = document.getElementById("speechText");
    const visualizerContainer = document.getElementById("visualizerContainer");
    const consoleLogs = document.getElementById("consoleLogs");
    const avatarFrame = document.getElementById("avatarFrame");
    
    // New Dialog Controls
    const customDialogue = document.getElementById("customDialogue");
    const charCounter = document.getElementById("charCounter");
    
    // Language Tabs
    const langTabs = [
        document.getElementById("langTabEn"),
        document.getElementById("langTabTh"),
        document.getElementById("langTabZh"),
        document.getElementById("langTabJa"),
        document.getElementById("langTabFr"),
        document.getElementById("langTabKo")
    ];
    
    // Audio FX
    const clickSfx = document.getElementById("clickSfx");
    const initializeSfx = document.getElementById("initializeSfx");

    // 2. Global Voice Engine State
    let synth = window.speechSynthesis;
    let voices = [];
    let typingTimeout;
    let debounceTimeout;
    let currentLang = "en"; // Default selected language
    
    // Asynchronous Speech Unlocking State
    let translatedText = "";
    let isTranslating = false;
    let activeOnlineAudio = null;
    
    // Multi-Language Greetings Definitions
    const greetings = {
        en: "Hello everybody!",
        th: "สวัสดีค่ะทุกคน ยินดีที่ได้รู้จักนะ",
        zh: "大家好！很高兴认识你们。",
        ja: "皆さん、こんにちは！はじめまして。",
        fr: "Bonjour tout le monde ! Enchanté de vous rencontrer.",
        ko: "여러분, 안녕하세요! 만나서 반가워요."
    };

    const placeholders = {
        en: "Type custom vocalization...",
        th: "พิมพ์ข้อความที่ต้องการให้ Imodkanfai พูด...",
        zh: "输入您想要 Imodkanfai 播放的语音内容...",
        ja: "Imodkanfaiに話してほしい言葉を入力してください...",
        fr: "Tapez ce que vous voulez que Imodkanfai dise...",
        ko: "Imodkanfai가 할 말을 입력하세요..."
    };

    // Offline Translation Dictionary (For robust file:// local execution without CORS block)
    const offlineDictionary = {
        "สวัสดี": { en: "Hello everybody!", th: "สวัสดีค่ะทุกคน ยินดีที่ได้รู้จักนะ", zh: "大家好！", ja: "皆さん、こんにちは！", fr: "Bonjour tout le monde !", ko: "여러분, 안녕하세요!" },
        "สวัสดีครับ": { en: "Hello everybody!", th: "สวัสดีค่ะทุกคน ยินดีที่ได้รู้จักนะ", zh: "大家好！", ja: "皆さん、こんにちは！", fr: "Bonjour tout le monde !", ko: "여러분, 안녕하세요!" },
        "สวัสดีค่ะ": { en: "Hello everybody!", th: "สวัสดีค่ะทุกคน ยินดีที่ได้รู้จักนะ", zh: "大家好！", ja: "皆さん、こんにちは！", fr: "Bonjour tout le monde !", ko: "여러분, 안녕하세요!" },
        "ขอบคุณ": { en: "Thank you very much.", th: "ขอบคุณมากค่ะ", zh: "非常感谢！", ja: "ありがとうございます！", fr: "Merci beaucoup !", ko: "정말 감사합니다!" },
        "ขอบคุณครับ": { en: "Thank you very much.", th: "ขอบคุณมากค่ะ", zh: "非常感谢！", ja: "ありがとうございます！", fr: "Merci beaucoup !", ko: "정말 감사합니다!" },
        "ขอบคุณค่ะ": { en: "Thank you very much.", th: "ขอบคุณมากค่ะ", zh: "非常感谢！", ja: "ありがとうございます！", fr: "Merci beaucoup !", ko: "정말 감사합니다!" },
        "สบายดีไหม": { en: "How are you doing?", th: "สบายดีไหมคะ", zh: "你好吗？", ja: "お元気ですか？", fr: "Comment allez-vous ?", ko: "잘 지내셨어요?" },
        "สบายดีไหมครับ": { en: "How are you doing?", th: "สบายดีไหมคะ", zh: "你好吗？", ja: "お元気ですか？", fr: "Comment allez-vous ?", ko: "잘 지내셨어요?" },
        "สบายดีไหมค่ะ": { en: "How are you doing?", th: "สบายดีไหมคะ", zh: "你好吗？", ja: "お元気ですか？", fr: "Comment allez-vous ?", ko: "잘 지내셨어요?" },
        "รักเธอ": { en: "I love you.", th: "รักทุกคนนะคะ", zh: "我爱你。", ja: "大好きだよ。", fr: "Je t'aime.", ko: "사랑해요." },
        
        "hello": { en: "Hello everybody!", th: "สวัสดีค่ะทุกคน ยินดีที่ได้รู้จักนะ", zh: "大家好！", ja: "皆さん、こんにちは！", fr: "Bonjour tout le monde !", ko: "여러분, 안녕하세요!" },
        "thank you": { en: "Thank you very much.", th: "ขอบคุณมากค่ะ", zh: "非常感谢！", ja: "ありがとうございます！", fr: "Merci beaucoup !", ko: "정말 감사합니다!" },
        "how are you": { en: "How are you doing?", th: "สบายดีไหมคะ", zh: "你好吗？", ja: "お元気ですか？", fr: "Comment allez-vous ?", ko: "잘 지내셨어요?" },
        "i love you": { en: "I love you.", th: "รักทุกคนนะคะ", zh: "我爱你。", ja: "大好きだよ。", fr: "Je t'aime.", ko: "사랑해요." }
    };

    const easterEggs = {
        en: [
            "Imodkanfai online! System efficiency is currently at ninety-nine percent.",
            "Neural sync established. Did you know the universe is expanding at seventy-three kilometers per second?",
            "Please do not touch my visual processors, it creates digital aberrations!",
            "I am running perfectly in your browser. Hello everybody!"
        ],
        th: [
            "ระบบออนไลน์แล้วค่ะ ประสิทธิภาพการทำงานอยู่ที่เก้าสิบเก้าเปอร์เซ็นต์",
            "เชื่อมต่อข้อมูลสมองกลแล้ว ยินดีต้อนรับทุกคนเข้าสู่แดนไซเบอร์นะคะ",
            "กรุณาอย่าจับหน้าจอของฉันบ่อยเกินไป มันรบกวนคลื่นสมองกลค่ะ",
            "สวัสดีค่ะทุกคน วันนี้อยากให้ฉันพูดอะไรดีคะ"
        ],
        zh: [
            "以太网络在线！系统效率处于百分之九十九。",
            "神经网络已同步。祝大家今天过得愉快！",
            "请不要随意触碰我的视觉传感器，这会引起数码干涉！",
            "大家好！我可以在您的网页里畅行无阻。"
        ],
        ja: [
            "イモドカンファイ、オンライン！システム効率は現在99パーセントです。",
            "ニューラル同期完了。宇宙が1秒間に73キロメートルで膨張していることをご存知ですか？",
            "私の視覚プロセッサに触れないでください。デジタル異常が発生します！",
            "お使いのブラウザで完璧に動作しています。皆さん、こんにちは！"
        ],
        fr: [
            "Imodkanfai en ligne ! L'efficacité du système est de quatre-vingt-dix-neuf pour cent.",
            "Synchronisation neuronale établie. Saviez-vous que l'univers prend soixante-treize kilomètres par seconde d'expansion ?",
            "S'il vous plaît, ne touchez pas à mes processeurs visuels, cela crée des aberrations numériques !",
            "Je fonctionne parfaitement dans votre navigateur. Bonjour tout le monde !"
        ],
        ko: [
            "이모드칸파이 온라인! 시스템 효율은 현재 99퍼센트입니다.",
            "신경망 동기화 완료. 우주가 매초 73킬로미터씩 팽창한다는 사실을 알고 계셨나요?",
            "제 시각 프로세서를 만지지 마세요. 디지털 이상이 발생합니다!",
            "브라우저에서 완벽하게 작동 중입니다. 여러분, 안녕하세요!"
        ]
    };

    // 3. Helper Functions
    // Logging Utility
    function addLogLine(message, type = "default") {
        const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        const line = document.createElement("div");
        line.className = `log-line ${type}`;
        line.innerHTML = `<span style="color: var(--text-muted)">[${time}]</span> > ${message}`;
        consoleLogs.appendChild(line);
        consoleLogs.scrollTop = consoleLogs.scrollHeight;
    }

    // Debounce Utility (To prevent heavy API hammering and lag)
    function debounce(func, delay) {
        return function(...args) {
            clearTimeout(debounceTimeout);
            debounceTimeout = setTimeout(() => func.apply(this, args), delay);
        };
    }

    // Sound FX Player
    function playSound(audioEl) {
        if (audioEl) {
            audioEl.volume = 0.25;
            audioEl.currentTime = 0;
            audioEl.play().catch(() => {
                // Prevent console error if browser blocks autoplay
            });
        }
    }

    // Typewriter Typing Effect
    function typeText(text, speed = 35) {
        clearTimeout(typingTimeout);
        speechText.textContent = "";
        let i = 0;
        
        function type() {
            if (i < text.length) {
                speechText.textContent += text.charAt(i);
                i++;
                typingTimeout = setTimeout(type, speed);
            }
        }
        type();
    }

    // 4. Voice Engine Setup (Filtered by selected language)
    function populateVoiceList() {
        if (typeof synth === 'undefined') return;
        
        // Force refresh voices list
        voices = synth.getVoices();
        voiceSelect.innerHTML = '';

        // 1. Add High-Quality Online Neural Stream Option as the primary recommendation
        const onlineOpt = document.createElement('option');
        onlineOpt.textContent = "🌐 Imodkanfai Neural Stream (Recommended)";
        onlineOpt.value = "online-neural";
        onlineOpt.setAttribute('data-name', 'online-neural');
        voiceSelect.appendChild(onlineOpt);
        
        // Filter voices based on active language tab
        const filteredVoices = voices.filter(voice => {
            const lang = voice.lang.toLowerCase();
            if (currentLang === "en") return lang.startsWith("en");
            if (currentLang === "th") return lang.startsWith("th");
            if (currentLang === "zh") return lang.startsWith("zh");
            if (currentLang === "ja") return lang.startsWith("ja") || lang.startsWith("jp");
            if (currentLang === "fr") return lang.startsWith("fr");
            if (currentLang === "ko") return lang.startsWith("ko");
            return false;
        });

        // Populate local voices
        filteredVoices.forEach((voice) => {
            const option = document.createElement('option');
            option.textContent = `💻 ${voice.name} (${voice.lang})`;
            option.setAttribute('data-lang', voice.lang);
            option.setAttribute('data-name', voice.name);
            voiceSelect.appendChild(option);
        });
        
        // Default to Imodkanfai Neural Stream
        voiceSelect.selectedIndex = 0;
    }

    // 5. Polling voices on startup to guarantee loading in Chrome/Edge
    let voiceLoadInterval = setInterval(() => {
        if (typeof synth !== 'undefined') {
            const list = synth.getVoices();
            if (list && list.length > 0) {
                voices = list;
                populateVoiceList();
                clearInterval(voiceLoadInterval);
                addLogLine(`Vocal engine: found ${voices.length} voice profiles on system.`, "success");
            }
        }
    }, 150);
    setTimeout(() => clearInterval(voiceLoadInterval), 6000);

    if (typeof synth !== 'undefined' && synth.onvoiceschanged !== undefined) {
        synth.onvoiceschanged = () => {
            populateVoiceList();
            addLogLine(`Speech Synthesis Core: Refreshed ${synth.getVoices().length} voice engines.`, "success");
        };
    }

    // Play startup chime
    setTimeout(() => {
        playSound(initializeSfx);
        addLogLine("Imodkanfai v3.5 fully calibrated.", "success");
        addLogLine("Multi-language engine active: EN | TH | ZH | JA | FR | KO", "system");
        
        // Local File Protocol Warning Diagnostic
        if (window.location.protocol === 'file:') {
            addLogLine("--------------------------------------------", "warning");
            addLogLine("PROTOCOL ALERT: Running via local file://", "warning");
            addLogLine("Browser security blocks cloud voices on local files.", "warning");
            addLogLine("RECOMMENDED: Run via local web server (http://localhost).", "warning");
            addLogLine("--------------------------------------------", "warning");
            addLogLine("PWA: Offline install disabled on local file://", "system");
        } else if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./service-worker.js')
                .then((registration) => {
                    addLogLine("PWA: Cyber-system cached & ready for offline launch.", "success");
                })
                .catch((err) => {
                    addLogLine(`PWA: service-worker registration stalled: ${err.message || err}`, "warning");
                });
        }
    }, 1000);

    // 6. Asynchronous Background Translation Sync (CRITICAL UX FIX)
    // Works online via MyMemory API, and falls back to a built-in dictionary offline to prevent CORS/file:// blocks!
    async function syncTranslation() {
        const rawText = customDialogue.value.trim();
        if (!rawText) {
            translatedText = "";
            return;
        }

        let targetMap = {
            en: "en",
            th: "th",
            zh: "zh-CN",
            ja: "ja",
            fr: "fr",
            ko: "ko"
        };
        const target = targetMap[currentLang] || "en";
        
        // Step 1: Check Offline Dictionary first for perfect instant file:// execution!
        const normalizedKey = rawText.toLowerCase().replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g,"");
        if (offlineDictionary[normalizedKey] && offlineDictionary[normalizedKey][currentLang]) {
            translatedText = offlineDictionary[normalizedKey][currentLang];
            addLogLine(`Local Translation Matrix Match: "${rawText}" -> "${translatedText}"`, "success");
            isTranslating = false;
            return;
        }

        // Step 2: Query Google Translate CORS-Free API if offline dictionary doesn't match
        isTranslating = true;
        
        try {
            const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${target}&dt=t&q=${encodeURIComponent(rawText)}`;
            const response = await fetch(url);
            const data = await response.json();
            
            if (data && data[0]) {
                let fullTranslation = "";
                data[0].forEach(segment => {
                    if (segment[0]) {
                        fullTranslation += segment[0];
                    }
                });
                translatedText = fullTranslation;
                addLogLine(`Neural patch synced: "${rawText.substring(0, 10)}..." -> "${translatedText.substring(0, 15)}..." (${target.toUpperCase()})`, "success");
            } else {
                throw new Error("Invalid API response format");
            }
        } catch (error) {
            // Fetch failed (CORS block or offline). Fallback to original text.
            translatedText = rawText;
            addLogLine(`Neural patch offline. Fallback to raw text.`, "warning");
        } finally {
            isTranslating = false;
        }
    }

    // 7. Speech Trigger & Execution
    function speak(textToSay) {
        // Browser standard check: Cancel any ongoing audio to un-stuck engine
        if (typeof synth !== 'undefined') {
            synth.cancel();
        }
        if (activeOnlineAudio) {
            activeOnlineAudio.pause();
            activeOnlineAudio = null;
        }

        // Get selected option name
        const selectedOption = voiceSelect.selectedOptions[0]?.getAttribute('data-name');
        
        // Route to Online Neural Voice Stream or Local Synthesis Fallback
        if (selectedOption === "online-neural") {
            let targetMap = {
                en: "en",
                th: "th",
                zh: "zh-CN",
                ja: "ja",
                fr: "fr",
                ko: "ko"
            };
            const target = targetMap[currentLang] || "en";
            const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${target}&client=tw-ob&q=${encodeURIComponent(textToSay)}`;
            
            try {
                const audio = new Audio(ttsUrl);
                audio.playbackRate = parseFloat(rateSlider.value);
                activeOnlineAudio = audio;
                
                audio.addEventListener("play", () => {
                    visualizerContainer.classList.add("speaking");
                    typeText(textToSay, 40 / audio.playbackRate);
                    addLogLine(`Broadcasting neural vocal stream: "${textToSay.substring(0, 15)}..."`, "success");
                });
                
                audio.addEventListener("ended", () => {
                    visualizerContainer.classList.remove("speaking");
                    addLogLine("Neural audio transmission finalized.", "success");
                    activeOnlineAudio = null;
                });
                
                audio.addEventListener("error", () => {
                    visualizerContainer.classList.remove("speaking");
                    addLogLine(`Neural stream failed. Redirecting to local synthesis...`, "warning");
                    activeOnlineAudio = null;
                    speakLocal(textToSay);
                });
                
                audio.play().catch(() => {
                    visualizerContainer.classList.remove("speaking");
                    addLogLine(`Neural stream blocked. Redirecting to local synthesis...`, "warning");
                    activeOnlineAudio = null;
                    speakLocal(textToSay);
                });
            } catch (err) {
                speakLocal(textToSay);
            }
            return;
        }

        // Local Web Speech API synthesis path
        speakLocal(textToSay);
    }

    function speakLocal(textToSay) {
        if (typeof synth === 'undefined') {
            addLogLine("Vocal Engine Error: Web Speech API unsupported.", "warning");
            return;
        }

        // Force get latest voices list
        voices = synth.getVoices();

        // Create utterance
        const utterance = new SpeechSynthesisUtterance(textToSay);
        
        // Assign selected voice module
        const selectedOption = voiceSelect.selectedOptions[0]?.getAttribute('data-name');
        let activeVoice = voices.find(v => v.name === selectedOption);
        
        // CRITICAL FAIL-SAFE OVERRIDE:
        const hasThaiCharacters = /[\u0E00-\u0E7F]/.test(textToSay);
        if (hasThaiCharacters && (!activeVoice || !activeVoice.lang.toLowerCase().startsWith("th"))) {
            const systemThaiVoice = voices.find(v => v.lang.toLowerCase().startsWith("th"));
            if (systemThaiVoice) {
                activeVoice = systemThaiVoice;
                addLogLine("Vocal Autofix: Redirected Thai text to Thai voice to prevent silence.", "warning");
            }
        }
        
        const hasChineseCharacters = /[\u4E00-\u9FFF]/.test(textToSay);
        if (hasChineseCharacters && (!activeVoice || !activeVoice.lang.toLowerCase().startsWith("zh"))) {
            const systemChineseVoice = voices.find(v => v.lang.toLowerCase().startsWith("zh"));
            if (systemChineseVoice) {
                activeVoice = systemChineseVoice;
                addLogLine("Vocal Autofix: Redirected Chinese text to Chinese voice to prevent silence.", "warning");
            }
        }
        
        const hasJapaneseCharacters = /[\u3040-\u30ff\u31f0-\u31ff\u4e00-\u9faf\uff66-\uff9f]/.test(textToSay);
        if (hasJapaneseCharacters && (!activeVoice || !activeVoice.lang.toLowerCase().startsWith("ja"))) {
            const systemJapaneseVoice = voices.find(v => v.lang.toLowerCase().startsWith("ja") || v.lang.toLowerCase().startsWith("jp"));
            if (systemJapaneseVoice) {
                activeVoice = systemJapaneseVoice;
                addLogLine("Vocal Autofix: Redirected Japanese text to Japanese voice.", "warning");
            }
        }
        
        const hasKoreanCharacters = /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f\uffa0-\uffdf]/.test(textToSay);
        if (hasKoreanCharacters && (!activeVoice || !activeVoice.lang.toLowerCase().startsWith("ko"))) {
            const systemKoreanVoice = voices.find(v => v.lang.toLowerCase().startsWith("ko"));
            if (systemKoreanVoice) {
                activeVoice = systemKoreanVoice;
                addLogLine("Vocal Autofix: Redirected Korean text to Korean voice.", "warning");
            }
        }

        if (activeVoice) {
            utterance.voice = activeVoice;
        } else {
            if (currentLang === "en") utterance.lang = "en-US";
            else if (currentLang === "th") utterance.lang = "th-TH";
            else if (currentLang === "zh") utterance.lang = "zh-CN";
            else if (currentLang === "ja") utterance.lang = "ja-JP";
            else if (currentLang === "fr") utterance.lang = "fr-FR";
            else if (currentLang === "ko") utterance.lang = "ko-KR";
        }

        utterance.pitch = parseFloat(pitchSlider.value);
        utterance.rate = parseFloat(rateSlider.value);

        utterance.onstart = () => {
            visualizerContainer.classList.add("speaking");
            typeText(textToSay, 40 / utterance.rate);
            addLogLine(`Broadcasting local vocal frequencies...`, "system");
        };

        utterance.onend = () => {
            visualizerContainer.classList.remove("speaking");
            addLogLine("Audio transmission finalized.", "success");
        };

        utterance.onerror = (e) => {
            visualizerContainer.classList.remove("speaking");
            if (e.error !== "interrupted") {
                addLogLine(`Vocal synthesis stalled: ${e.error || 'Connection Stalled'}`, "warning");
            }
        };

        synth.speak(utterance);

        let r = setInterval(() => {
            if (!synth.speaking) {
                clearInterval(r);
            } else {
                synth.resume();
            }
        }, 10000);
    }

    // 8. Interactive Event Listeners
    // Transmit button click (Awaiting translation if in progress or missing)
    speakBtn.addEventListener("click", async () => {
        playSound(clickSfx);
        
        const rawText = customDialogue.value.trim();
        
        if (!rawText) {
            const textToSay = greetings[currentLang];
            addLogLine(`Command: BROADCAST_DEFAULT_GREETING`, "system");
            speak(textToSay);
        } else {
            // Await translation if not yet completed or currently translating
            if (!translatedText || isTranslating) {
                addLogLine("Awaiting neural translation patch sync...", "system");
                await syncTranslation();
            }
            
            const textToSay = translatedText || rawText;
            addLogLine(`Command: BROADCAST_CUSTOM_DIALOGUE`, "system");
            speak(textToSay);
        }
    });

    // Companion Avatar click interaction
    avatarFrame.addEventListener("click", () => {
        playSound(clickSfx);
        
        // Bounce animation reset
        avatarFrame.style.animation = 'none';
        setTimeout(() => {
            avatarFrame.style.animation = 'floatCard 6s ease-in-out infinite';
        }, 10);

        // Get a random easter egg phrase from active language pool
        const langEggs = easterEggs[currentLang] || easterEggs["en"];
        const index = Math.floor(Math.random() * langEggs.length);
        const selectedPhrase = langEggs[index];
        
        addLogLine(`Avatar touched. Engaging random neural voice-log #${index}...`, "system");
        speak(selectedPhrase);
    });

    // Language selector tabs click handlers
    langTabs.forEach(tab => {
        if (!tab) return;
        tab.addEventListener("click", () => {
            playSound(clickSfx);
            
            // Remove active state from all tabs
            langTabs.forEach(t => t.classList.remove("active"));
            
            // Set clicked tab as active
            tab.classList.add("active");
            
            // Set global active language
            currentLang = tab.getAttribute("data-lang");
            
            // Redraw filtered voice list
            populateVoiceList();
            
            // Update custom dialogue placeholder
            customDialogue.placeholder = placeholders[currentLang];
            
            addLogLine(`Language profile switched to [${currentLang.toUpperCase()}]`, "system");
            
            // Trigger instant pre-translation sync for the existing text in the new language!
            syncTranslation();
        });
    });

    // Custom Text Input Event (Pre-translates as user types, debounced at 600ms)
    customDialogue.addEventListener("input", (e) => {
        const len = e.target.value.length;
        charCounter.textContent = `${len} / 100`;
    });

    customDialogue.addEventListener("input", debounce(() => {
        syncTranslation();
    }, 600));

    // Force pre-translation sync when clicking out of input
    customDialogue.addEventListener("blur", () => {
        syncTranslation();
    });

    // Speech parameters controls listeners
    rateSlider.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value).toFixed(1);
        rateVal.textContent = `${val}x`;
    });

    rateSlider.addEventListener("change", (e) => {
        addLogLine(`Parameters: Speech rate adjusted to ${e.target.value}x`);
    });

    pitchSlider.addEventListener("input", (e) => {
        const val = parseFloat(e.target.value).toFixed(1);
        pitchVal.textContent = val;
    });

    pitchSlider.addEventListener("change", (e) => {
        addLogLine(`Parameters: Speech pitch adjusted to ${e.target.value}`);
    });

    voiceSelect.addEventListener("change", () => {
        const name = voiceSelect.selectedOptions[0]?.getAttribute('data-name') || "System Default";
        addLogLine(`Neural patch changed to voice module: ${name}`, "system");
    });
});
