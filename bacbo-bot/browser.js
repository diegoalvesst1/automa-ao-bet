const { chromium } = require('playwright')
const { getSignal, setSignal, getComandoTelegram, setComandoTelegram } = require("./signalStore")
const input = require("input")

async function iniciarNavegador() {
    const browser = await chromium.launch({ headless: false, slowMo: 100 })
    const page = await browser.newPage()
    const { setPage } = require("./browserPage")
    setPage(page)

    await page.goto('https://sortenabet.bet.br/games/evolution/bac-bo', { waitUntil: 'domcontentloaded' })
    try { await page.getByRole('button', { name: 'Sim' }).click({ timeout: 5000 }) } catch {}
    await page.waitForTimeout(3000)

    // LOGIN
    await page.locator('button:has-text("Entrar")').first().click()
    await page.waitForTimeout(2000)
    const email = await input.text("📧 Email: ")
    const senha = await input.password("🔒 Senha: ")
    await page.locator('xpath=/html/body/div[4]/div/div/div/div/div[1]/div/div[2]/div[1]/div[2]/form/div[1]/label/input').fill(email)
    await page.locator('xpath=/html/body/div[4]/div/div/div/div/div[1]/div/div[2]/div[1]/div[2]/form/div[2]/div/label/input').fill(senha)
    await page.locator('xpath=/html/body/div[4]/div/div/div/div/div[1]/div/div[2]/div[1]/div[2]/form/div[4]/button').click()

    console.log("✅ LOGIN REALIZADO")
    
    const frameGame = page.frameLocator('iframe[title="Bac Bo Iframe"]').frameLocator('iframe')
    await page.waitForTimeout(8000)

    // ==========================================
    // 🟢 FUNÇÃO BLINDADA PARA LER VALORES
    // ==========================================
    async function lerValor(mensagem) {
        let resposta = await input.text(mensagem);
        if (!resposta || resposta.trim() === '') return 0;
        
        // Remove espaços, troca vírgula por ponto e ignora letras
        resposta = resposta.replace(/,/g, '.').replace(/[^\d.]/g, '');
        const numero = parseFloat(resposta);
        
        return isNaN(numero) ? 0 : numero;
    }

    // ==========================================
    // ⚙️ CONFIGURAÇÕES INICIAIS
    // ==========================================
    const stopWin = await lerValor("💰 Stop Win (Lucro Alvo): ");
    const stopLoss = await lerValor("💥 Stop Loss (Perda Máxima): ");
    
    let textoPular = await input.text("⏭️ Quantos sinais pular entre apostas? (0 para não pular): ");
    const sinaisParaPular = parseInt(textoPular) || 0;
    
    const inputGale = (await input.text("🔁 Usar Gale? (s/n): ")).toLowerCase().trim();
    const usarGale = inputGale === "s" || inputGale === "sim";
    
    const entradaCor = await lerValor("🎯 Entrada COR: ");
    const entradaTie = await lerValor("🎯 Entrada TIE: ");

    let gale1Cor = entradaCor, gale1Tie = entradaTie, gale2Cor = entradaCor, gale2Tie = entradaTie;
    if (usarGale) {
        gale1Cor = await lerValor("🔁 Gale 1 COR: ");
        gale1Tie = await lerValor("🔁 Gale 1 TIE: ");
        gale2Cor = await lerValor("🔁 Gale 2 COR: ");
        gale2Tie = await lerValor("🔁 Gale 2 TIE: ");
    }

    console.log("🚀 SISTEMA LIBERADO - MODO CONTROLE TELEGRAM")

    let corAtual = null;
    let metaAlvo = Infinity;
    let limitePerda = -Infinity;
    let saldoInicialDefinido = false;

    // ==========================================
    // 🟢 FUNÇÃO PARA FECHAR POPUP DE AJUDA
    // ==========================================
    async function fecharPopupAjuda() {
        try {
            const btnFechar = frameGame.locator('[data-role="window-help_close"]');
            if (await btnFechar.isVisible({ timeout: 2000 })) {
                console.log("🛠️ Fechando popup de informações da mesa...");
                await btnFechar.click({ force: true, timeout: 2000 });
                await page.waitForTimeout(1000); 
            }
        } catch (e) {}
    }

    await fecharPopupAjuda();

    // ==========================================
    // 🟢 KEEP ALIVE E ANTI-IDLE
    // ==========================================
    setInterval(async () => {
        try {
            await frameGame.locator('body').click({ position: { x: 10, y: 10 }, force: true, timeout: 1000 }).catch(() => {});
        } catch {}
    }, 45000);

    // ==========================================
    // 🟢 FUNÇÃO DE LEITURA DO SALDO
    // ==========================================
    async function obterSaldo() {
        try {
            const elementoSaldo = frameGame.locator('.DSllQU').first();
            const texto = await elementoSaldo.textContent({ timeout: 2000 });
            if (!texto) return null;

            let limpo = texto.replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '');
            const valorFinal = parseFloat(limpo);
            return isNaN(valorFinal) ? null : valorFinal;
        } catch (e) {
            return null;
        }
    }

    // ==========================================
    // 🟢 FUNÇÕES DA MESA E FICHAS
    // ==========================================
    async function checarMesaAberta() {
        try { 
            const fichaAtiva = frameGame.locator('[data-role="chip"]').first();
            return await fichaAtiva.isVisible({ timeout: 800 });
        }
        catch { return false; }
    }

    async function esperarMesaAberta() {
        while (true) {
            if (await checarMesaAberta()) return;
            await page.waitForTimeout(400);
        }
    }

    async function clicarFichas(valorTotal, botaoDestino) {
        const ficha5 = frameGame.locator('[data-role="chip"][data-value="5"]').first();
        const ficha10 = frameGame.locator('[data-role="chip"][data-value="10"]').first();
        const ficha25 = frameGame.locator('[data-role="chip"][data-value="25"]').first();
        const ficha125 = frameGame.locator('[data-role="chip"][data-value="125"]').first();

        let restante = valorTotal;
        const listaFichas = [
            { v: 125, loc: ficha125 },
            { v: 25,  loc: ficha25 },
            { v: 10,  loc: ficha10 },
            { v: 5,   loc: ficha5 }
        ];

        console.log(`💰 Preparando aposta de R$ ${valorTotal}`);

        for (const f of listaFichas) {
            while (restante >= f.v) {
                if (!(await checarMesaAberta())) {
                    await page.waitForTimeout(300); 
                    if (!(await checarMesaAberta())) { 
                        console.log("⚠️ A mesa fechou antes de terminar a aposta!");
                        return false;
                    }
                }
                
                await f.loc.click({ timeout: 3000, force: true }); 
                await page.waitForTimeout(600);
                
                await botaoDestino.click({ timeout: 3000, force: true }); 
                await page.waitForTimeout(600);
                
                restante -= f.v;
            }
        }
        return true;
    }

    async function apostar(valorCor, valorTie) {
        const bPlayer = frameGame.locator('[data-role="bacbo-bet-spot-Player"]');
        const bBanker = frameGame.locator('[data-role="bacbo-bet-spot-Banker"]');
        const bTie = frameGame.locator('[data-role="bacbo-bet-spot-Tie"]');

        let botaoCor = corAtual === "azul" ? bPlayer : bBanker;

        // O bot só aposta se o valor for ESTRITAMENTE maior que 0. Se você digitou 0, ele ignora.
        if (valorCor > 0) {
            const sucesso = await clicarFichas(valorCor, botaoCor);
            if (!sucesso) return; 
        }
        if (valorTie > 0) {
            await clicarFichas(valorTie, bTie);
        }
    }

    // ==========================================
    // ⚙️ MOTOR PRINCIPAL DO BOT
    // ==========================================
    async function rodarLoopInfinito() {
        let tempoUltimaAcao = Date.now(); 
        let contadorSinaisPulados = 0; 

        while (true) {
            try {
                if (!saldoInicialDefinido) {
                    const saldoLido = await obterSaldo();
                    if (saldoLido !== null) {
                        saldoInicialDefinido = true;
                        metaAlvo = stopWin > 0 ? saldoLido + stopWin : Infinity;
                        limitePerda = stopLoss > 0 ? saldoLido - stopLoss : -Infinity;
                        console.log(`\n🏦 Saldo Inicial Capturado: R$ ${saldoLido.toFixed(2)}`);
                        if (stopWin > 0) console.log(`🎯 Stop Win configurado para parar em: R$ ${metaAlvo.toFixed(2)}`);
                        if (stopLoss > 0) console.log(`🛑 Stop Loss configurado para parar em: R$ ${limitePerda.toFixed(2)}`);
                    }
                }

                if (Date.now() - tempoUltimaAcao >= 120000) {
                    if (!(await checarMesaAberta())) {
                        console.log("\n🔄 2 min sem ações: Recarregando página para evitar desconexão...");
                        await page.reload({ waitUntil: 'domcontentloaded' });
                        await page.waitForTimeout(10000); 
                        
                        await fecharPopupAjuda();
                        
                        tempoUltimaAcao = Date.now(); 
                        continue; 
                    }
                }

                const signal = getSignal();
                if (signal) {
                    if (sinaisParaPular > 0 && contadorSinaisPulados < sinaisParaPular) {
                        contadorSinaisPulados++;
                        console.log(`\n⏭️ SINAL IGNORADO: ${signal.cor.toUpperCase()}. (Pulos: ${contadorSinaisPulados}/${sinaisParaPular})`);
                        
                        setSignal(null);
                        setComandoTelegram(null);
                        tempoUltimaAcao = Date.now();
                        continue; 
                    }

                    contadorSinaisPulados = 0;

                    corAtual = signal.cor;
                    setSignal(null);
                    setComandoTelegram(null);
                    
                    console.log(`\n🚀 SINAL APROVADO: ${corAtual.toUpperCase()}. Aguardando mesa...`);
                    await esperarMesaAberta();
                    await apostar(entradaCor, entradaTie);
                    
                    tempoUltimaAcao = Date.now(); 

                    console.log("⏳ Aposta realizada. Aguardando resultado do Telegram...");
                    let aguardandoTelegram = true;
                    
                    while (aguardandoTelegram) {
                        const comando = getComandoTelegram();
                        if (comando) {
                            setComandoTelegram(null);
                            if (comando === 'WIN') { 
                                console.log("✅ GREEN CONFIRMADO!"); 
                                aguardandoTelegram = false; 
                            }
                            else if (comando === 'LOSS') { 
                                console.log("🛑 LOSS CONFIRMADO!"); 
                                aguardandoTelegram = false; 
                            }
                            else if (comando === 'G1') { 
                                if (usarGale) { 
                                    await esperarMesaAberta(); 
                                    await apostar(gale1Cor, gale1Tie); 
                                    tempoUltimaAcao = Date.now(); 
                                } else {
                                    aguardandoTelegram = false;
                                }
                            }
                            else if (comando === 'G2') { 
                                if (usarGale) { 
                                    await esperarMesaAberta(); 
                                    await apostar(gale2Cor, gale2Tie); 
                                    tempoUltimaAcao = Date.now(); 
                                } else {
                                    aguardandoTelegram = false;
                                }
                            }
                        }
                        await page.waitForTimeout(1000);
                    }

                    await page.waitForTimeout(3000); 
                    const saldoAtual = await obterSaldo();
                    
                    if (saldoAtual !== null && saldoInicialDefinido) {
                        console.log(`\n💰 SALDO ATUALIZADO: R$ ${saldoAtual.toFixed(2)}`);
                        
                        if (stopWin > 0 && saldoAtual >= metaAlvo) {
                            console.log(`🎉 [STOP WIN ATINGIDO] Meta alcançada! Encerrando robô...`);
                            await browser.close();
                            process.exit(0);
                        }
                        if (stopLoss > 0 && saldoAtual <= limitePerda) {
                            console.log(`💥 [STOP LOSS ATINGIDO] Limite de segurança! Encerrando robô...`);
                            await browser.close();
                            process.exit(0);
                        }
                    } else {
                        console.log(`⚠️ (Saldo atualizando na corretora, será checado na próxima rodada)`);
                    }
                }
            } catch (e) { 
                console.error("⚠️ Erro no loop:", e.message); 
            }
            await page.waitForTimeout(500);
        }
    }

    rodarLoopInfinito();
}

module.exports = { iniciarNavegador }