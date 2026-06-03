const { iniciarTelegram } = require("./telegram.js")
const { iniciarNavegador } = require("./browser.js")
const { iniciarHistorico } = require("./history.js")
const { getSignal, setSignal, getUltimoResultadoMesa, getUltimoResultadoMesaTimestamp, setUltimoResultadoMesa, setAguardandoResultado } = require("./signalStore")
async function start() {

    console.log("=========================================")
    console.log("🚀 INICIANDO SISTEMA BAC BO")
    console.log("=========================================\n")

    try {

        // =====================================
        // 1. ABRE NAVEGADOR E CONFIGURAÇÕES
        // =====================================
        // O sistema vai pausar aqui pedindo seu login e valores de entrada/gale.
        console.log("🌐 Abrindo navegador para login e configurações...")
        await iniciarNavegador()
        console.log("\n✅ Browser configurado com sucesso!")

        // =====================================
        // 2. INICIA TELEGRAM
        // =====================================
        // Só conecta no Telegram depois que tudo no navegador estiver pronto.
        console.log("\n📡 Conectando Telegram para ouvir sinais...")
        await iniciarTelegram()
        console.log("✅ Telegram conectado!")

        // =====================================
        // 3. INICIA HISTÓRICO
        // =====================================
        console.log("\n📊 Iniciando monitor do histórico da mesa...")
        iniciarHistorico()

        // Pequeno delay para history estabilizar a leitura da tela
        await new Promise(resolve => setTimeout(resolve, 3000))

        console.log("\n=========================================")
        console.log("✅ SISTEMA TOTALMENTE ONLINE")
        console.log("🎯 Aguardando sinais do Telegram...")
        console.log("=========================================\n")

    } catch (error) {
        console.error("❌ ERRO CRÍTICO:", error)
    }
}

start()