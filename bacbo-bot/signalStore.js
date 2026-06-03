let state = {
    // SINAL TELEGRAM
    currentSignal: null,
    // ÚLTIMO RESULTADO REAL DA MESA
    ultimoResultadoMesa: null,
    // TIMESTAMP DE QUANDO O RESULTADO DA MESA FOI COLETADO
    ultimoResultadoMesaTimestamp: 0,
    // RESULTADO ANTES DA ENTRADA
    resultadoAntesEntrada: null,
    // TIMESTAMP DA ÚLTIMA ENTRADA
    ultimaEntradaTimestamp: 0,
    // CONTROLE CICLO
    cicloAtivo: false,
    aguardandoResultado: false,
    galeAtual: 0,
    corAtual: null,
    ultimoSignalProcessado: null,
    ultimoResultadoProcessado: null
}
let comandoTelegram = null;

function setComandoTelegram(comando) {
    comandoTelegram = comando;
}

function getComandoTelegram() {
    return comandoTelegram;
}
function setSignal(signal) {
    state.currentSignal = signal
}

function getSignal() {
    return state.currentSignal
}

function setUltimoResultadoMesa(resultado) {
    state.ultimoResultadoMesa = resultado
    // Grava o milissegundo exato que o monitor capturou o resultado
    state.ultimoResultadoMesaTimestamp = resultado ? Date.now() : 0
}

function getUltimoResultadoMesa() {
    return state.ultimoResultadoMesa
}

function getUltimoResultadoMesaTimestamp() {
    return state.ultimoResultadoMesaTimestamp
}

function setResultadoAntesEntrada(resultado) {
    state.resultadoAntesEntrada = resultado
}

function getResultadoAntesEntrada() {
    return state.resultadoAntesEntrada
}

function setUltimaEntradaTimestamp(valor) {
    state.ultimaEntradaTimestamp = valor
}

function getUltimaEntradaTimestamp() {
    return state.ultimaEntradaTimestamp
}

function setCicloAtivo(valor) {
    state.cicloAtivo = valor
}

function getCicloAtivo() {
    return state.cicloAtivo
}

function setAguardandoResultado(valor) {
    state.aguardandoResultado = valor
}

function getAguardandoResultado() {
    return state.aguardandoResultado
}

function setGaleAtual(valor) {
    state.galeAtual = valor
}

function getGaleAtual() {
    return state.galeAtual
}

function setCorAtual(cor) {
    state.corAtual = color
}

function getCorAtual() {
    return state.corAtual
}

function setUltimoSignalProcessado(valor) {
    state.ultimoSignalProcessado = valor
}

function getUltimoSignalProcessado() {
    return state.ultimoSignalProcessado
}

function setUltimoResultadoProcessado(valor) {
    state.ultimoResultadoProcessado = valor
}

function getUltimoResultadoProcessado() {
    return state.ultimoResultadoProcessado
}

function resetCycle() {
    state.currentSignal = null
    state.resultadoAntesEntrada = null
    state.ultimoResultadoMesaTimestamp = 0
    state.aguardandoResultado = false
    state.galeAtual = 0
    state.corAtual = null
}
function clearUltimoResultado() {
    state.ultimoResultadoMesa = null;
    state.ultimoResultadoMesaTimestamp = 0;
}
// Não esqueça de exportar essa função no module.exports!

module.exports = {
    setSignal,
    getSignal,
    setUltimoResultadoMesa,
    getUltimoResultadoMesa,
    getUltimoResultadoMesaTimestamp, // <-- Nova exportação indispensável
    setResultadoAntesEntrada,
    getResultadoAntesEntrada,
    setUltimaEntradaTimestamp,
    getUltimaEntradaTimestamp,
    clearUltimoResultado,
    setCicloAtivo,
    getCicloAtivo,
    setAguardandoResultado,
    getAguardandoResultado,
    setGaleAtual,
    getGaleAtual,
    setCorAtual,
    getCorAtual,
    setComandoTelegram, 
    getComandoTelegram,
    setUltimoSignalProcessado,
    getUltimoSignalProcessado,
    setUltimoResultadoProcessado,
    getUltimoResultadoProcessado,
    resetCycle
}