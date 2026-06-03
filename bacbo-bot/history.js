const { getPage } = require("./browserPage")
const { setUltimoResultadoMesa, getAguardandoResultado } = require("./signalStore")

async function iniciarHistorico() {
    const page = getPage()
    if (!page) return

    const frameGame = page.frameLocator('iframe[title="Bac Bo Iframe"]').frameLocator('iframe')
    let estadoMesaAnterior = null

    while (true) {
        try {
            // VERIFICAÇÃO DE SEGURANÇA:
            // Se o navegador for fechado, encerra o loop para não dar erro
            if (page.isClosed()) {
                console.log("⚠️ Navegador fechado, encerrando monitor de histórico.");
                break;
            }

            const ficha = frameGame.locator('.nWWtSd > svg').first()
            const mesaAberta = await ficha.isVisible({ timeout: 500 }).catch(() => false)
            const estadoMesaAtual = mesaAberta ? "ABERTA" : "FECHADA"

            if (estadoMesaAnterior !== null && estadoMesaAtual !== estadoMesaAnterior) {
                if (estadoMesaAtual === "ABERTA" && estadoMesaAnterior === "FECHADA") {
                    
                    // SÓ LÊ SE O BOT ESTIVER ESPERANDO RESULTADO
                    if (getAguardandoResultado()) {
                        console.log("⏳ Aguardando animação para ler resultado...");
                        await page.waitForTimeout(3000) // Aguarda a animação da mesa

                        const textos = frameGame.locator('text')
                        const total = await textos.count()
                        let historico = []
                        
                        for (let i = 0; i < total; i++) {
                            const texto = await textos.nth(i).textContent()
                            const letra = texto?.trim()?.toUpperCase()
                            if (letra === "P" || letra === "B" || letra === "T") historico.push(letra)
                        }

                        if (historico.length > 0) {
                            const resultadoAtual = historico[historico.length - 1]
                            console.log(`🎯 RESULTADO DETECTADO: ${resultadoAtual}`)
                            setUltimoResultadoMesa(resultadoAtual)
                        }
                    }
                }
                estadoMesaAnterior = estadoMesaAtual
            }
            // Define o estado inicial se for a primeira rodada
            if (estadoMesaAnterior === null) estadoMesaAnterior = estadoMesaAtual

        } catch (e) {
            // Se der erro aqui (ex: frame sumiu), apenas ignora e tenta no próximo ciclo
        }
        await page.waitForTimeout(1000)
    }
}

module.exports = { iniciarHistorico }