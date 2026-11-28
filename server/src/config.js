export const PORT = process.env.PORT || 8080;
export const HOLD_TIMEOUT = 10000;        // máximo que a sala espera alguém carregar
export const BUFFERING_COOLDOWN = 30000;  // depois de um timeout, ignora quem travou
export const PING_INTERVAL = 30000;       // de quanto em quanto tempo checa conexões mortas