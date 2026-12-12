# Raíz · Reto 1: Donaciones trazables

Hackathon **Raíz: construye para donar** (BAF × Stellar × JaveBlockchain), Bogotá, 12-dic-2026.

Página para donar a la cuenta de la fundación con el **programa en el memo**, y tablero público que lee esos pagos desde Horizon. Sin contrato inteligente. Todo en **Stellar testnet** (sin dinero real ni datos de niños o pacientes).

## Qué hay
- `src/index.ts`
  - `cuentaDePrueba()`: crea y fondea una cuenta con Friendbot.
  - `donar(donante, fundacion, monto, programa)`: pago en XLM con memo de texto.
  - `listarDonaciones(fundacion)`: pagos recibidos, con el programa leído del memo.
  - `totalesPorPrograma()`: agregados para el tablero.

La interfaz vive en [raiz-front](https://github.com/CoKeFish/raiz-front), que incluye este repo como submódulo.

## Uso
```bash
npm install
```
