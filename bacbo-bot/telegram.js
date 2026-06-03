const { TelegramClient } = require("telegram")
const { StringSession } = require("telegram/sessions")
const { NewMessage } = require("telegram/events")
const input = require("input")
const fs = require("fs")

const {
    setSignal,
    setComandoTelegram
} = require("./signalStore")

const apiId = 154
const apiHash = "#"

const ID_DO_GRUPO_CORRETO = "#####"

// =========================
// SESSION
// =========================
let savedSession = ""
if (fs.existsSync("session.txt")) {
    savedSession = fs.readFileSync("session.txt", "utf8")
}

const stringSession = new StringSession(savedSession)

// =========================
// CONTROLE ANTI DUPLICADO
// =========================
const processedMessages = new Set()

// =========================
// HELPERS
// =========================
function getChatId(event) {
    try {
        const peer = event.message.peerId
        if (!peer) return null
        if (peer.channelId) return `-100${peer.channelId}`
        if (peer.chatId) return `-100${peer.chatId}`
        return null
    } catch {
        return null
    }
}

// =========================
// PARSER DE SINAL
// =========================
function parseSinal(texto) {
    const msg = texto.toLowerCase()
    const isEntrada = msg.includes("entrada confirmada") || msg.includes("confirmada")

    if (!isEntrada) return null

    let cor = null
    if (msg.includes("🔴") || msg.includes("vermelho")) { cor = "vermelho" }
    if (msg.includes("🔵") || msg.includes("azul")) { cor = "azul" }

    if (!cor) return null

    return {
        cor,
        galeAtual: 0,
        time: Date.now()
    }
}

// =========================
// CLIENT START
// =========================
async function iniciarTelegram() {
    const client = new TelegramClient(stringSession, apiId, apiHash, {
        connectionRetries: 10
    })

    console.log("📡 Conectando Telegram...")

    await client.start({
        phoneNumber: async () => input.text("📱 Número: "),
        password: async () => input.text("🔐 Senha 2FA: "),
        phoneCode: async () => input.text("📩 Código: ")
    })

    console.log("\n✅ TELEGRAM CONECTADO")
    console.log("🎯 Grupo alvo:", ID_DO_GRUPO_CORRETO)

    const novaSessao = client.session.save()
    fs.writeFileSync("session.txt", novaSessao)
    console.log("💾 Sessão salva")

    // =========================
    // EVENTO MENSAGEM
    // =========================
    client.addEventHandler(async (event) => {
        try {
            const msg = event.message
            if (!msg) return

            const chatId = getChatId(event)
            if (!chatId || chatId !== ID_DO_GRUPO_CORRETO) return

            const msgId = msg.id
            const key = `${chatId}_${msgId}`

            if (processedMessages.has(key)) return
            processedMessages.add(key)
            if (processedMessages.size > 1500) { processedMessages.clear() }

            const texto = msg.message
            if (!texto) return

            // =========================
            // FILTRO DE MENSAGENS (IGNORAR)
            // =========================
            const textoUpper = texto.toUpperCase()
            if (
                textoUpper.includes("PRÉ-ALERTA") || 
                (textoUpper.includes("ESTAMOS A") && textoUpper.includes("GREENS")) || 
                textoUpper.includes("🎯 ACERTAMOS") ||
                textoUpper.includes("ÚLTIMAS 20 RODADAS")
            ) { 
                return // Ignora mensagens desnecessárias silenciosamente
            }

            console.log("\n📩 NOVA MSG DO TELEGRAM:")
            console.log(texto)

            // =========================
            // WIN
            // =========================
            if (textoUpper.includes("PAGA") || textoUpper.includes("PAGA NÓISSSS") || textoUpper.includes("WIN") || textoUpper.includes("GREEN")) {
                console.log("✅ WIN DETECTADO")
                setComandoTelegram("WIN")
                return
            }

            // =========================
            // LOSS
            // =========================
            if (textoUpper.includes("LOSS") || textoUpper.includes("RED")) {
                console.log("❌ LOSS DETECTADO")
                setComandoTelegram("LOSS")
                return
            }

            // =========================
            // G1 (Cobre qualquer variação como "Proteção Confirmada G1 em andamento")
            // =========================
            if (textoUpper.includes("G1") || textoUpper.includes("GALE 1")) {
                console.log("🔁 G1 DETECTADO (Proteção em andamento)")
                setComandoTelegram("G1")
                return
            }

            // =========================
            // G2 (Cobre qualquer variação como "Proteção Confirmada G2 em andamento")
            // =========================
            if (textoUpper.includes("G2") || textoUpper.includes("GALE 2")) {
                console.log("🔁 G2 DETECTADO (Proteção em andamento)")
                setComandoTelegram("G2")
                return
            }

            // =========================
            // NOVO SINAL
            // =========================
            const sinal = parseSinal(texto)
            if (sinal) {
                console.log("🚀 NOVO SINAL:", sinal)
                setSignal(sinal)
                return
            }

        } catch (err) {
            console.log("⚠️ ERRO TELEGRAM EVENT:", err.message)
        }
    }, new NewMessage({}))

    // =========================
    // KEEP ALIVE
    // =========================
    setInterval(async () => {
        try {
            await client.getMe()
        } catch (e) {
            console.log("🔄 Telegram keep-alive falhou")
        }
    }, 60000)
}

module.exports = {
    iniciarTelegram
}