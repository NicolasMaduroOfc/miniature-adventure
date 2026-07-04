/**
 * SCRIPTANDO - Bookmarklet Premium V6 Apple Style
 * Created by Pajé
 * 
 * Refinamentos:
 * 1. Design Apple Glassmorphism - Preto, Branco, Cinza com translúcido real
 * 2. Ícones minimalistas SVG (sem emojis)
 * 3. Sistema de captura corrigido e funcional
 * 4. Interface elegante e profissional
 */

(() => {
    if (window.scriptando_loaded) {
        console.log("SCRIPTANDO já está em execução.");
        return;
    }
    window.scriptando_loaded = true;

    const PREFIX = 'scriptando-';
    const LOGO_URL = 'https://iili.io/C7kiXTu.png';

    const IA_CONFIG = {
        puter: {
            enabled: true,
            models: [
                "gpt-4o",
                "claude-3-5-sonnet",
                "llama-3.1-405b",
                "gemini-1.5-pro",
                "mistral-large"
            ]
        }
    };

    // SVG Icons
    const ICONS = {
        lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>',
        settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"></circle><path d="M12 1v6m0 6v6M4.22 4.22l4.24 4.24m2.12 2.12l4.24 4.24M1 12h6m6 0h6m-15.78 7.78l4.24-4.24m2.12-2.12l4.24-4.24"></path></svg>',
        target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="12" r="5"></circle><circle cx="12" cy="12" r="9"></circle></svg>',
        play: '<svg viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>',
        check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>',
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
        back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M19 12H5M12 19l-7-7 7-7"></path></svg>',
        minimize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>',
        refresh: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polyline points="23 4 23 10 17 10"></polyline><polyline points="1 20 1 14 7 14"></polyline><path d="M3.51 9a9 9 0 0 1 14.85-3.36M20.49 15a9 9 0 0 1-14.85 3.36"></path></svg>',
        unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 9.9 1"></path></svg>',
        loading: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" opacity="0.3"></circle><path d="M12 2a10 10 0 0 1 10 10" stroke-linecap="round"></path></svg>'
    };

    function carregarDependencias() {
        return new Promise((resolve, reject) => {
            if (typeof puter !== 'undefined') {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://js.puter.com/v2/';
            script.onload = () => {
                console.log("Sistema de IA carregado com sucesso.");
                resolve();
            };
            script.onerror = (e) => {
                console.error("Erro ao carregar sistema de IA:", e);
                reject(e);
            };
            document.head.appendChild(script);
        });
    }

    // ============================================================
    // FUNÇÕES DE SELEÇÃO DE ÁREA (GOOGLE LENS STYLE)
    // ============================================================

    function iniciarCapturaPergunta() {
        // CORREÇÃO: Esconder menu e bolinha ao iniciar seleção
        const panelOriginal = document.querySelector(`.${PREFIX}panel`);
        const ballOriginal = document.querySelector(`.${PREFIX}ball`);
        if (panelOriginal) panelOriginal.style.display = 'none';
        if (ballOriginal) ballOriginal.style.display = 'none';

        const overlay = document.createElement('div');
        overlay.id = `${PREFIX}capture-overlay`;
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.6);
            z-index: 10000002;
            cursor: crosshair;
            backdrop-filter: blur(4px);
        `;

        const canvas = document.createElement('canvas');
        canvas.id = `${PREFIX}selection-canvas`;
        canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            z-index: 10000003;
            cursor: crosshair;
        `;
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const mensagem = document.createElement('div');
        mensagem.id = `${PREFIX}capture-msg`;
        mensagem.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.8);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.15);
            border-radius: 16px;
            padding: 32px;
            color: #fff;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            text-align: center;
            z-index: 10000004;
            max-width: 320px;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
            transition: opacity 0.5s ease;
        `;
        mensagem.innerHTML = `
            <div style="font-size: 18px; font-weight: 500; margin-bottom: 12px; letter-spacing: -0.5px;">Selecione a Pergunta</div>
            <div style="font-size: 13px; color: rgba(255, 255, 255, 0.6); line-height: 1.6; font-weight: 300;">
                Clique e arraste para selecionar a área da pergunta que deseja resolver.
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.appendChild(canvas);
        document.body.appendChild(mensagem);

        // CORREÇÃO: Mensagem some em 3 segundos
        setTimeout(() => {
            const msg = document.getElementById(`${PREFIX}capture-msg`);
            if (msg) {
                msg.style.opacity = '0';
                setTimeout(() => msg.remove(), 500);
            }
        }, 3000);

        const ctx = canvas.getContext('2d');
        let isDrawing = false;
        let startX, startY;
        let currentSel = null;

        function redraw() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            // CORREÇÃO: Fundo escurecido mas com "buraco" limpo na seleção
            ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            if (currentSel) {
                // Limpa a área da seleção (buraco nítido)
                ctx.clearRect(currentSel.x, currentSel.y, currentSel.w, currentSel.h);
                // Borda da seleção
                ctx.strokeStyle = '#007AFF';
                ctx.lineWidth = 2;
                ctx.strokeRect(currentSel.x, currentSel.y, currentSel.w, currentSel.h);
            }
        }
        
        redraw();

        function startSelection(e) {
            isDrawing = true;
            const rect = canvas.getBoundingClientRect();
            startX = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
            startY = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
        }

        function drawSelection(e) {
            if (!isDrawing) return;
            const rect = canvas.getBoundingClientRect();
            const currentX = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
            const currentY = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;

            currentSel = {
                x: Math.min(startX, currentX),
                y: Math.min(startY, currentY),
                w: Math.abs(currentX - startX),
                h: Math.abs(currentY - startY)
            };
            redraw();
        }

        function endSelection(e) {
            if (!isDrawing) return;
            isDrawing = false;
        }

        canvas.addEventListener('mousedown', startSelection);
        canvas.addEventListener('mousemove', drawSelection);
        canvas.addEventListener('mouseup', endSelection);
        canvas.addEventListener('touchstart', startSelection);
        canvas.addEventListener('touchmove', drawSelection);
        canvas.addEventListener('touchend', endSelection);

        const botoesDiv = document.createElement('div');
        botoesDiv.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            display: flex;
            gap: 12px;
            z-index: 10000005;
        `;

        const btnConfirmar = document.createElement('button');
        btnConfirmar.innerHTML = ICONS.check;
        btnConfirmar.style.cssText = `
            background: #007AFF;
            border: none;
            color: #fff;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            cursor: pointer;
            box-shadow: 0 8px 24px rgba(0, 122, 255, 0.3);
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        const btnCancelar = document.createElement('button');
        btnCancelar.innerHTML = ICONS.close;
        btnCancelar.style.cssText = `
            background: rgba(255, 255, 255, 0.1);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            color: #fff;
            width: 56px;
            height: 56px;
            border-radius: 50%;
            cursor: pointer;
            transition: all 0.2s;
            display: flex;
            align-items: center;
            justify-content: center;
        `;

        botoesDiv.appendChild(btnConfirmar);
        botoesDiv.appendChild(btnCancelar);
        document.body.appendChild(botoesDiv);

        btnCancelar.onclick = () => {
            overlay.remove();
            canvas.remove();
            const msg = document.getElementById(`${PREFIX}capture-msg`);
            if (msg) msg.remove();
            botoesDiv.remove();
            // CORREÇÃO: Voltar menu e bolinha
            if (panelOriginal) panelOriginal.style.display = 'flex';
            if (ballOriginal) ballOriginal.style.display = 'flex';
        };

        btnConfirmar.onclick = async () => {
            if (!currentSel || currentSel.w < 10) {
                alert('Por favor, selecione uma área da pergunta.');
                return;
            }

            const sel = currentSel;
            
            // CORREÇÃO: Esconder TUDO antes da captura para evitar imagem em branco/cinza
            overlay.style.display = 'none';
            canvas.style.display = 'none';
            botoesDiv.style.display = 'none';
            const msg = document.getElementById(`${PREFIX}capture-msg`);
            if (msg) msg.style.display = 'none';

            try {
                // Pequena pausa para o DOM atualizar
                await new Promise(r => setTimeout(r, 150));
                
                const fullCanvas = await html2canvas(document.body, {
                    useCORS: true,
                    allowTaint: true,
                    logging: false,
                    backgroundColor: null,
                    x: window.scrollX + sel.x,
                    y: window.scrollY + sel.y,
                    width: sel.w,
                    height: sel.h
                });
                
                const imageData = fullCanvas.toDataURL('image/png');

                overlay.remove();
                canvas.remove();
                botoesDiv.remove();
                if (msg) msg.remove();

                // CORREÇÃO: Reaparecer painel com resultado
                if (panelOriginal) {
                    panelOriginal.style.display = 'flex';
                    panelOriginal.classList.add('open');
                    abrirPaginaAutomacao('IA Resultado');
                }

                await processarPerguntaSelecionada(imageData);
            } catch (e) {
                console.error("Erro na captura:", e);
                alert("Erro ao capturar imagem.");
                if (panelOriginal) panelOriginal.style.display = 'flex';
            }
        };
    }

    async function processarPerguntaSelecionada(imageData) {
        const pageContent = document.getElementById(`${PREFIX}page-content`);
        pageContent.innerHTML = `
            <div class="${PREFIX}glass-container" style="align-items: center; justify-content: center; min-height: 200px; gap: 16px;">
                <div style="width: 32px; height: 32px; color: #007AFF; animation: spin 1s linear infinite;">
                    ${ICONS.loading}
                </div>
                <div style="color: rgba(255, 255, 255, 0.6); font-size: 13px; font-weight: 400;">Analisando pergunta...</div>
            </div>
        `;

        try {
            if (!puter.auth.isSignedIn()) {
                await puter.auth.signIn();
            }

            // CORREÇÃO: Prompt para respostas longas e variadas
            const instrucao = `Analise a imagem da pergunta e forneça a RESPOSTA CORRETA de forma completa. Se for múltipla escolha, indique a letra/número e o texto da opção. Se for dissertativa ou preenchimento, forneça o texto completo da resposta. Seja direto e preciso.`;

            let resposta = '';
            for (const model of IA_CONFIG.puter.models) {
                try {
                    const result = await puter.ai.chat([{
                        role: "user",
                        content: [
                            { type: "image_url", image_url: { url: imageData } },
                            { type: "text", text: instrucao }
                        ]
                    }], { model: model });

                    resposta = (result.message ? result.message.content : result).toString().trim();
                    if (resposta && resposta.length > 0) break;
                } catch (e) {
                    console.warn(`Modelo ${model} falhou`);
                }
            }

            if (!resposta || resposta.length === 0) {
                throw new Error("Nenhuma IA conseguiu processar a pergunta.");
            }

            pageContent.innerHTML = `
                <div class="${PREFIX}glass-container" style="animation: slideIn 0.4s ease;">
                    <div style="font-size: 11px; color: #007AFF; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.8px; font-weight: 700;">Resposta da IA</div>
                    <div style="background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); padding: 16px; border-radius: 12px; color: #fff; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${resposta}</div>
                    <button class="${PREFIX}glass-btn" id="${PREFIX}btn-nova-pergunta" style="margin-top: 16px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                        <span style="width: 16px; height: 16px;">${ICONS.refresh}</span>
                        <span>Nova Pergunta</span>
                    </button>
                </div>
            `;

            document.getElementById(`${PREFIX}btn-nova-pergunta`).onclick = () => {
                abrirPaginaAutomacao('Automação');
            };

        } catch (erro) {
            console.error("Erro:", erro);
            pageContent.innerHTML = `
                <div class="${PREFIX}glass-container">
                    <span class="${PREFIX}glass-desc" style="color: rgba(255, 150, 150, 0.8);">Erro ao processar: ${erro.message}</span>
                    <button class="${PREFIX}glass-btn" id="${PREFIX}btn-tentar-novamente" style="display: flex; align-items: center; justify-content: center; gap: 8px;">
                        <span style="width: 16px; height: 16px;">${ICONS.refresh}</span>
                        <span>Tentar Novamente</span>
                    </button>
                </div>
            `;
            document.getElementById(`${PREFIX}btn-tentar-novamente`).onclick = iniciarCapturaPergunta;
        }
    }

    // ============================================================
    // FUNÇÕES DE CAPTURA E RESOLUÇÃO DE QUESTÕES
    // ============================================================

    async function capturarDadosDaQuestao() {
        const elementoPergunta = document.querySelector('.question-text-color, [data-testid="question-container-text"], .q-text');
        const textoPergunta = elementoPergunta ? elementoPergunta.innerText.trim() : "";

        const elementoImagemQuestao = document.querySelector('img[data-testid="question-container-image"], .question-image img');
        const urlImagemQuestao = elementoImagemQuestao ? elementoImagemQuestao.src : null;

        let tipo = "multiple-choice";

        const isMultipleResponse = document.querySelectorAll('input[type="checkbox"], .option-checkbox').length > 0;
        if (isMultipleResponse) tipo = "multiple-response";

        const inputElement = document.querySelector('input[type="text"], textarea, .cloze-input, .open-ended-input');
        if (inputElement) {
            if (inputElement.tagName.toLowerCase() === 'textarea' || inputElement.classList.contains('open-ended-input')) {
                tipo = "open-ended";
            } else {
                tipo = "fill-in-the-blank";
            }
        }

        if (document.querySelector('.match-container, .drag-drop-item')) tipo = "match";

        const elementosOpcoes = document.querySelectorAll('.option, [data-testid^="option-"], .answer-option');
        const listaOpcoes = await Promise.all(Array.from(elementosOpcoes).map(async (el, index) => {
            const imgElement = el.querySelector('img');
            const imageUrl = imgElement ? imgElement.src : null;
            return {
                texto: el.innerText.trim(),
                imagem: imageUrl,
                elemento: el,
                index: index
            };
        }));

        const temOpcoesComImagem = listaOpcoes.some(opt => opt.imagem !== null);
        if (temOpcoesComImagem && (!textoPergunta || urlImagemQuestao)) {
            tipo = "image-choice";
        }

        if (textoPergunta || listaOpcoes.length > 0 || urlImagemQuestao) {
            return {
                pergunta: textoPergunta,
                imagemQuestao: urlImagemQuestao,
                opcoes: listaOpcoes,
                tipo: tipo
            };
        }
        return null;
    }

    async function chamarIA(instrucao, imagemQuestaoUrl = null, modelName, dadosQuestao = null) {
        try {
            if (IA_CONFIG.puter.enabled) {
                const contentArray = [];
                if (imagemQuestaoUrl) {
                    contentArray.push({ type: "image_url", image_url: { url: imagemQuestaoUrl } });
                }
                if (dadosQuestao && dadosQuestao.tipo === "image-choice" && dadosQuestao.opcoes.some(opt => opt.imagem)) {
                    dadosQuestao.opcoes.forEach((opt, i) => {
                        if (opt.imagem) {
                            contentArray.push({ type: "text", text: `Opção ${i + 1}:` });
                            contentArray.push({ type: "image_url", image_url: { url: opt.imagem } });
                        }
                    });
                }
                contentArray.push({ type: "text", text: instrucao });

                const respostaBruta = await puter.ai.chat([{ role: "user", content: contentArray }], { model: modelName });
                return (respostaBruta.message ? respostaBruta.message.content : respostaBruta).toString().trim();
            }
        } catch (aiError) {
            console.error(`Erro na chamada do sistema de IA:`, aiError);
            throw new Error(`O sistema de IA não respondeu ou encontrou um erro.`);
        }
        return null;
    }

    async function executarResolucao() {
        if (IA_CONFIG.puter.enabled && !puter.auth.isSignedIn()) {
            try {
                await puter.auth.signIn();
            } catch (e) {
                alert("Por favor, conecte-se ao sistema de IA para continuar.");
                return;
            }
        }

        const botaoResolver = document.getElementById(`${PREFIX}btn-resolver-perguntas`);
        if (botaoResolver) {
            botaoResolver.innerText = "Analisando...";
            botaoResolver.disabled = true;
        }

        try {
            const dados = await capturarDadosDaQuestao();
            if (!dados) {
                alert("Nenhuma questão detectada. Tente quando a pergunta aparecer.");
                if (botaoResolver) {
                    botaoResolver.innerHTML = `<span style="width: 16px; height: 16px;">${ICONS.play}</span><span>Resolver Perguntas</span>`;
                    botaoResolver.disabled = false;
                }
                return;
            }

            // CORREÇÃO: Instrução para respostas longas/completas
            let instrucao = `Você é um especialista em resolver questões de provas e quizzes. Analise a seguinte questão e forneça a resposta correta de forma completa. Se for múltipla escolha, forneça apenas o número da opção. Se for preenchimento ou dissertativa, forneça o texto completo.\n\n`;
            if (dados.pergunta) {
                instrucao += `Pergunta: ${dados.pergunta}\n`;
            }

            if (dados.tipo === "image-choice") {
                instrucao += `A questão pode ter uma pergunta em texto ou imagem, e as opções de resposta são IMAGENS. Sua tarefa é analisar cuidadosamente a pergunta e o CONTEÚDO VISUAL de CADA IMAGEM das opções.\n`;
                instrucao += `Sua resposta DEVE ser APENAS o NÚMERO da opção de imagem correta (ex: 2).`;
            } else if (dados.tipo === "fill-in-the-blank") {
                instrucao += "Esta é uma questão de preencher lacuna. Responda com o texto exato que deve ser digitado na lacuna.";
            } else if (dados.tipo === "open-ended") {
                instrucao += "Esta é uma questão dissertativa/aberta. Escreva uma resposta completa e bem estruturada.";
            } else if (dados.tipo === "match") {
                instrucao += "Esta é uma questão de relacionar pares. Responda no formato: 'Item A -> Resposta 1 | Item B -> Resposta 2'.";
            } else if (dados.tipo === "multiple-response") {
                instrucao += `Esta é uma questão de MÚLTIPLAS RESPOSTAS.\nOpções:\n${dados.opcoes.map(o => (o.index + 1) + ". " + o.texto).join("\n")}\nResponda com os NÚMEROS das opções corretas, separados por vírgula (ex: 1, 3, 4).`;
            } else {
                instrucao += `Esta é uma questão de MÚLTIPLA ESCOLHA.\nOpções:\n${dados.opcoes.map(o => (o.index + 1) + ". " + o.texto).join("\n")}\nSua resposta DEVE ser o NÚMERO da opção correta.`;
            }

            const aiResponses = [];
            if (IA_CONFIG.puter.enabled && IA_CONFIG.puter.models.length > 0) {
                for (const model of IA_CONFIG.puter.models) {
                    try {
                        const response = await chamarIA(instrucao, dados.imagemQuestao, model, dados);
                        if (response) {
                            aiResponses.push({ response: response, source: model });
                        }
                    } catch (e) {
                        console.warn(`Modelo falhou`);
                    }
                }
            }

            if (aiResponses.length === 0) {
                throw new Error("Nenhuma IA conseguiu gerar uma resposta.");
            }

            let respostaTexto = aiResponses[0].response;
            if (aiResponses.length > 1) {
                const responseCounts = {};
                aiResponses.forEach(res => {
                    responseCounts[res.response] = (responseCounts[res.response] || 0) + 1;
                });
                let maxCount = 0;
                for (const res in responseCounts) {
                    if (responseCounts[res] > maxCount) {
                        maxCount = responseCounts[res];
                        respostaTexto = res;
                    }
                }
            }

            if (dados.tipo === "fill-in-the-blank" || dados.tipo === "open-ended") {
                const input = document.querySelector('input[type="text"], textarea, .cloze-input, .open-ended-input');
                if (input) {
                    input.value = respostaTexto;
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                }
            } else if (dados.tipo === "multiple-response" || dados.tipo === "image-choice") {
                const numeroEncontrado = respostaTexto.match(/\d+/g);
                let indicesCorretos = [];
                if (numeroEncontrado) {
                    numeroEncontrado.forEach(num => {
                        const idx = parseInt(num.trim()) - 1;
                        if (!isNaN(idx) && idx >= 0 && idx < dados.opcoes.length) {
                            indicesCorretos.push(idx);
                        }
                    });
                }
                indicesCorretos.forEach(idx => {
                    if (dados.opcoes[idx]) {
                        dados.opcoes[idx].elemento.click();
                    }
                });
            } else {
                const numeroEncontrado = respostaTexto.match(/\d+/);
                let idxCorreto = -1;
                if (numeroEncontrado && numeroEncontrado.length > 0) {
                    const parsedNum = parseInt(numeroEncontrado[0].trim());
                    if (!isNaN(parsedNum) && parsedNum >= 1 && parsedNum <= dados.opcoes.length) {
                        idxCorreto = parsedNum - 1;
                    }
                }
                if (idxCorreto !== -1 && idxCorreto >= 0 && idxCorreto < dados.opcoes.length) {
                    dados.opcoes[idxCorreto].elemento.click();
                }
            }
        } catch (erro) {
            console.error("Erro:", erro);
            alert("Erro ao processar. " + erro.message);
        } finally {
            if (botaoResolver) {
                botaoResolver.innerHTML = `<span style="width: 16px; height: 16px;">${ICONS.play}</span><span>Resolver Perguntas</span>`;
                botaoResolver.disabled = false;
            }
        }
    }

    async function gerenciarConexao() {
        try {
            if (IA_CONFIG.puter.enabled && puter.auth.isSignedIn()) {
                await puter.auth.signOut();
                atualizarStatusConexao(false);
            } else {
                await puter.auth.signIn();
                atualizarStatusConexao(true);
            }
        } catch (e) {
            console.error(e);
            alert("Erro ao gerenciar conexão com o sistema de IA.");
        }
    }

    function atualizarStatusConexao(conectado) {
        const btnIA = document.getElementById(`${PREFIX}btn-ia`);
        if (btnIA) {
            btnIA.innerHTML = conectado ? 
                `<span style="width: 16px; height: 16px;">${ICONS.unlock}</span><span>Sistema Conectado</span>` :
                `<span style="width: 16px; height: 16px;">${ICONS.lock}</span><span>Conectar Sistema</span>`;
        }
    }

    // ============================================================
    // ESTILOS CSS
    // ============================================================

    const style = document.createElement('style');
    style.id = `${PREFIX}styles`;
    style.innerHTML = `
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@200;300;400;500;600;700&display=swap');

        @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }

        @keyframes slideIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        .${PREFIX}overlay {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0, 0, 0, 0.4); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
            z-index: 9999999; display: flex; flex-direction: column;
            align-items: center; justify-content: center; color: white;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            transition: opacity 1s ease;
        }

        .${PREFIX}logo-init {
            width: 100px; opacity: 0; transform: scale(0.8);
            transition: all 1.5s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .${PREFIX}logo-init.visible { opacity: 1; transform: scale(1); }

        .${PREFIX}loader-container {
            margin-top: 40px; width: 280px; opacity: 0;
            transition: opacity 0.5s ease; text-align: center;
        }
        .${PREFIX}loader-container.visible { opacity: 1; }

        .${PREFIX}progress-track {
            width: 100%; height: 2px; background: rgba(255, 255, 255, 0.1);
            border-radius: 10px; overflow: hidden; margin-bottom: 20px;
        }
        .${PREFIX}progress-fill {
            width: 0%; height: 100%; background: #007AFF;
            transition: width 0.2s linear;
        }

        .${PREFIX}status-text {
            font-size: 12px; font-weight: 400; letter-spacing: 0.5px;
            color: rgba(255, 255, 255, 0.6); height: 20px;
        }

        .${PREFIX}ball {
            position: fixed; top: 40px; left: 40px; width: 56px; height: 56px;
            background: rgba(20, 20, 20, 0.8); backdrop-filter: blur(20px);
            border-radius: 14px; display: flex; align-items: center; justify-content: center;
            cursor: move; z-index: 9999998; border: 1px solid rgba(255, 255, 255, 0.15);
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
            opacity: 0; transform: scale(0);
            transition: opacity 0.5s, transform 0.5s;
            touch-action: none;
        }
        .${PREFIX}ball.visible { opacity: 1; transform: scale(1); }
        .${PREFIX}ball.hidden { opacity: 0; transform: scale(0); pointer-events: none; }
        .${PREFIX}ball img { width: 28px; pointer-events: none; }

        .${PREFIX}panel {
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 360px; max-width: 95vw; height: 450px; max-height: 85vh;
            background: rgba(15, 15, 15, 0.85); backdrop-filter: blur(30px);
            border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.15);
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6); z-index: 10000001;
            display: none; flex-direction: column; overflow: hidden; opacity: 0;
            transition: opacity 0.4s ease;
            touch-action: none;
        }
        .${PREFIX}panel.open { display: flex; opacity: 1; }

        .${PREFIX}header {
            padding: 20px 24px; display: flex; align-items: center; justify-content: space-between;
            background: rgba(255, 255, 255, 0.05); cursor: move;
            touch-action: none; border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .${PREFIX}brand { display: flex; align-items: center; gap: 10px; pointer-events: none; }
        .${PREFIX}title {
            font-size: 15px; font-weight: 700; letter-spacing: -0.2px;
            color: #fff;
        }
        .${PREFIX}controls { display: flex; gap: 12px; }
        .${PREFIX}ctrl-btn {
            background: none; border: none; color: rgba(255, 255, 255, 0.5); cursor: pointer;
            font-size: 16px; transition: 0.2s; width: 24px; height: 24px;
            display: flex; align-items: center; justify-content: center;
        }
        .${PREFIX}ctrl-btn:hover { color: rgba(255, 255, 255, 0.8); }

        .${PREFIX}content { flex: 1; padding: 24px; display: flex; flex-direction: column; gap: 12px; position: relative; overflow-y: auto; }
        
        .${PREFIX}main-btn {
            background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12);
            padding: 16px; border-radius: 12px; color: #fff; font-size: 13px; font-weight: 600;
            cursor: pointer; transition: 0.3s; text-align: center;
            display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .${PREFIX}main-btn:hover { background: rgba(255, 255, 255, 0.1); border-color: rgba(255, 255, 255, 0.16); }

        .${PREFIX}glass-container {
            background: rgba(255, 255, 255, 0.03); border: 1px solid rgba(255, 255, 255, 0.08);
            padding: 16px; border-radius: 16px; display: flex; flex-direction: column; gap: 12px;
        }
        .${PREFIX}glass-desc { font-size: 13px; color: rgba(255, 255, 255, 0.6); font-weight: 400; line-height: 1.5; }
        .${PREFIX}glass-btn {
            background: #007AFF; border: none; padding: 12px; border-radius: 10px; color: #fff;
            cursor: pointer; transition: 0.3s; font-weight: 600; font-size: 13px;
            display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .${PREFIX}glass-btn:hover { background: #0062CC; }

        .${PREFIX}view-page {
            position: absolute; top: 0; left: 100%; width: 100%; height: 100%;
            background: rgba(10, 10, 10, 0.98); transition: left 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            padding: 24px; z-index: 10; display: flex; flex-direction: column;
            overflow-y: auto; backdrop-filter: blur(20px);
        }
        .${PREFIX}view-page.active { left: 0; }
        .${PREFIX}back-link {
            display: inline-flex; align-items: center; gap: 8px; color: #007AFF;
            cursor: pointer; font-size: 13px; margin-bottom: 16px; font-weight: 600;
            width: auto; height: 24px; background: none; border: none; padding: 0;
        }
        .${PREFIX}back-link:hover { color: #fff; }

        .${PREFIX}footer { padding: 12px; text-align: center; border-top: 1px solid rgba(255, 255, 255, 0.08); }
        .${PREFIX}footer-text { font-size: 10px; font-weight: 400; color: rgba(255, 255, 255, 0.3); letter-spacing: 0.5px; }

        .${PREFIX}tuto-overlay {
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0, 0, 0, 0.3); z-index: 10000000; display: none;
            pointer-events: auto; backdrop-filter: blur(4px);
        }
        .${PREFIX}tuto-mask {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5); z-index: 10000001;
            border-radius: 12px; pointer-events: none; display: none;
        }
        .${PREFIX}tuto-balloon {
            position: fixed; background: rgba(255, 255, 255, 0.95); color: #000; padding: 16px 20px;
            border-radius: 12px; font-size: 13px; z-index: 10000005;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15); opacity: 0; transition: 0.3s;
            max-width: 220px; text-align: center; pointer-events: none; font-weight: 400;
        }
        .${PREFIX}tuto-balloon.visible { opacity: 1; }

        .${PREFIX}resolver-btn {
            background: rgba(255, 255, 255, 0.08);
            border: 1px solid rgba(255, 255, 255, 0.12);
            color: #ffffff; font-size: 13px; font-weight: 600;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
            padding: 14px; border-radius: 12px; cursor: pointer;
            transition: all 0.2s ease; width: 100%;
            display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .${PREFIX}resolver-btn:hover {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.16);
        }
        .${PREFIX}resolver-btn:active { transform: scale(0.98); }
        .${PREFIX}resolver-btn:disabled { opacity: 0.5; cursor: not-allowed; }

        svg { stroke-linecap: round; stroke-linejoin: round; }

        @media (max-width: 480px) {
            .${PREFIX}panel { width: 92vw; height: 75vh; }
            .${PREFIX}ball { width: 50px; height: 50px; }
        }
    `;
    document.head.appendChild(style);

    const body = document.body;

    const overlay = document.createElement('div');
    overlay.className = `${PREFIX}overlay`;
    overlay.innerHTML = `
        <img src="${LOGO_URL}" class="${PREFIX}logo-init" id="${PREFIX}init-logo">
        <div class="${PREFIX}loader-container" id="${PREFIX}loader">
            <div class="${PREFIX}progress-track"><div class="${PREFIX}progress-fill" id="${PREFIX}progress"></div></div>
            <div class="${PREFIX}status-text" id="${PREFIX}status">INICIALIZANDO</div>
        </div>
    `;
    body.appendChild(overlay);

    const ball = document.createElement('div');
    ball.className = `${PREFIX}ball`;
    ball.innerHTML = `<img src="${LOGO_URL}">`;
    body.appendChild(ball);

    const panel = document.createElement('div');
    panel.className = `${PREFIX}panel`;
    panel.innerHTML = `
        <div class="${PREFIX}header" id="${PREFIX}panel-header">
            <div class="${PREFIX}brand"><img src="${LOGO_URL}" width="18"><span class="${PREFIX}title">SCRIPTANDO</span></div>
            <div class="${PREFIX}controls">
                <button class="${PREFIX}ctrl-btn" id="${PREFIX}min-btn">${ICONS.minimize}</button>
                <button class="${PREFIX}ctrl-btn" id="${PREFIX}close-btn">${ICONS.close}</button>
            </div>
        </div>
        <div class="${PREFIX}content">
            <div class="${PREFIX}main-btn" id="${PREFIX}btn-ia">
                <span style="width: 16px; height: 16px;">${ICONS.lock}</span>
                <span>Conectar Sistema</span>
            </div>
            <div class="${PREFIX}main-btn" id="${PREFIX}btn-automacao">
                <span style="width: 16px; height: 16px;">${ICONS.settings}</span>
                <span>Automação</span>
            </div>
            
            <div class="${PREFIX}view-page" id="${PREFIX}subpage">
                <button class="${PREFIX}back-link" id="${PREFIX}back-btn">${ICONS.back} Voltar</button>
                <h2 id="${PREFIX}page-title" style="font-weight: 700; margin-bottom: 16px; color: #fff; font-size: 16px; letter-spacing: -0.5px;"></h2>
                <div id="${PREFIX}page-content" style="flex: 1;"></div>
            </div>
        </div>
        <div class="${PREFIX}footer"><div class="${PREFIX}footer-text">CREATED BY PAJÉ</div></div>
    `;
    body.appendChild(panel);

    const tutoOverlay = document.createElement('div');
    tutoOverlay.className = `${PREFIX}tuto-overlay`;
    body.appendChild(tutoOverlay);

    const tutoMask = document.createElement('div');
    tutoMask.className = `${PREFIX}tuto-mask`;
    body.appendChild(tutoMask);

    const tutoBalloon = document.createElement('div');
    tutoBalloon.className = `${PREFIX}tuto-balloon`;
    body.appendChild(tutoBalloon);

    // ============================================================
    // LÓGICA DE ARRASTAR COM LIMITES
    // ============================================================

    function makeDraggable(el, handle = el) {
        let isDragging = false;
        let startX, startY, initialX, initialY;

        function startDrag(e) {
            if (e.target.tagName === 'BUTTON' || e.target.closest('button')) return;
            isDragging = true;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            startX = clientX;
            startY = clientY;
            initialX = el.offsetLeft;
            initialY = el.offsetTop;
            if (el.classList.contains(`${PREFIX}panel`)) {
                el.style.transform = 'none';
                el.style.margin = '0';
            }
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
            document.addEventListener('touchmove', onMouseMove);
            document.addEventListener('touchend', onMouseUp);
        }

        function onMouseMove(e) {
            if (!isDragging) return;
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const dx = clientX - startX;
            const dy = clientY - startY;
            
            // CORREÇÃO: Limites de tela
            let newX = initialX + dx;
            let newY = initialY + dy;
            const maxX = window.innerWidth - el.offsetWidth;
            const maxY = window.innerHeight - el.offsetHeight;
            el.style.left = Math.max(0, Math.min(newX, maxX)) + 'px';
            el.style.top = Math.max(0, Math.min(newY, maxY)) + 'px';
        }

        function onMouseUp() {
            isDragging = false;
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('touchmove', onMouseMove);
            document.removeEventListener('touchend', onMouseUp);
        }

        handle.addEventListener('mousedown', startDrag);
        handle.addEventListener('touchstart', startDrag);
    }

    makeDraggable(ball);
    makeDraggable(panel, document.getElementById(`${PREFIX}panel-header`));

    // ============================================================
    // CARREGAMENTO
    // ============================================================

    const phrases = ["Carregando...", "Preparando Interface...", "Conectando...", "Finalizando..."];
    
    setTimeout(() => {
        const logo = document.getElementById(`${PREFIX}init-logo`);
        if(logo) logo.classList.add('visible');
        setTimeout(() => {
            const loader = document.getElementById(`${PREFIX}loader`);
            if(loader) loader.classList.add('visible');
            let progress = 0;
            let phraseIndex = 0;
            const statusEl = document.getElementById(`${PREFIX}status`);
            
            const interval = setInterval(() => {
                progress += 1;
                const fill = document.getElementById(`${PREFIX}progress`);
                if(fill) fill.style.width = progress + '%';
                
                if (progress % 25 === 0 && phraseIndex < phrases.length) {
                    if(statusEl) statusEl.innerText = phrases[phraseIndex++];
                }

                if (progress >= 100) {
                    clearInterval(interval);
                    setTimeout(() => {
                        overlay.style.opacity = '0';
                        setTimeout(() => {
                            overlay.remove();
                            ball.classList.add('visible');
                            startTutorial();
                        }, 1000);
                    }, 500);
                }
            }, 30);
        }, 1500);
    }, 100);

    // ============================================================
    // TUTORIAL
    // ============================================================

    function startTutorial() {
        tutoOverlay.style.display = 'block';
        const ballRect = ball.getBoundingClientRect();
        tutoMask.style.display = 'block';
        tutoMask.style.top = `${ballRect.top - 8}px`;
        tutoMask.style.left = `${ballRect.left - 8}px`;
        tutoMask.style.width = `${ballRect.width + 16}px`;
        tutoMask.style.height = `${ballRect.height + 16}px`;

        tutoBalloon.innerText = "Clique para abrir o painel.";
        tutoBalloon.style.top = `${ballRect.top + 70}px`;
        tutoBalloon.style.left = `${ballRect.left}px`;
        tutoBalloon.classList.add('visible');

        ball.style.zIndex = '10000010';
        const ballClick = () => {
            ball.style.zIndex = '9999998';
            ball.removeEventListener('click', ballClick);
            openPanel();
            finishTutorial();
        };
        ball.addEventListener('click', ballClick);
    }

    function finishTutorial() {
        tutoOverlay.style.display = 'none';
        tutoMask.style.display = 'none';
        tutoBalloon.classList.remove('visible');
        setTimeout(() => tutoBalloon.remove(), 300);
    }

    // ============================================================
    // AÇÕES DO PAINEL
    // ============================================================

    function openPanel() {
        panel.classList.add('open');
        ball.classList.add('hidden');
    }

    function closePanel() {
        panel.classList.remove('open');
        ball.classList.remove('hidden');
    }

    function toggleMinimize() {
        closePanel();
    }

    document.getElementById(`${PREFIX}close-btn`).onclick = closePanel;
    document.getElementById(`${PREFIX}min-btn`).onclick = toggleMinimize;
    ball.onclick = openPanel;

    function abrirPaginaAutomacao(titulo) {
        const subpage = document.getElementById(`${PREFIX}subpage`);
        const titleEl = document.getElementById(`${PREFIX}page-title`);
        const contentEl = document.getElementById(`${PREFIX}page-content`);
        
        titleEl.innerText = titulo;
        subpage.classList.add('active');

        if (titulo === 'Automação') {
            contentEl.innerHTML = `
                <div class="${PREFIX}glass-container">
                    <span class="${PREFIX}glass-desc">Resolva questões automaticamente ou selecione uma área da tela.</span>
                    <button class="${PREFIX}resolver-btn" id="${PREFIX}btn-resolver-perguntas">
                        <span style="width: 16px; height: 16px;">${ICONS.play}</span>
                        <span>Resolver Perguntas</span>
                    </button>
                    <button class="${PREFIX}resolver-btn" id="${PREFIX}btn-selecionar-pergunta" style="background: #007AFF; border: none; margin-top: 10px;">
                        <span style="width: 16px; height: 16px;">${ICONS.target}</span>
                        <span>Selecionar Pergunta</span>
                    </button>
                </div>
            `;
            document.getElementById(`${PREFIX}btn-resolver-perguntas`).onclick = executarResolucao;
            document.getElementById(`${PREFIX}btn-selecionar-pergunta`).onclick = iniciarCapturaPergunta;
        }
    }

    document.getElementById(`${PREFIX}back-btn`).onclick = () => {
        document.getElementById(`${PREFIX}subpage`).classList.remove('active');
    };

    document.getElementById(`${PREFIX}btn-automacao`).onclick = () => abrirPaginaAutomacao('Automação');
    document.getElementById(`${PREFIX}btn-ia`).onclick = gerenciarConexao;

    // Carregar html2canvas via CDN para garantir a captura
    const h2cScript = document.createElement('script');
    h2cScript.src = 'https://html2canvas.hertzen.com/dist/html2canvas.min.js';
    document.head.appendChild(h2cScript);

    carregarDependencias();

})();
