// Reto 1 · Donaciones trazables
// Pagos en Stellar testnet a la cuenta de la fundación, con el programa en el memo,
// y lectura pública de esos pagos desde Horizon. Sin contrato inteligente.
import {
  Asset,
  BASE_FEE,
  Horizon,
  Keypair,
  Memo,
  Networks,
  Operation,
  TransactionBuilder,
} from "@stellar/stellar-sdk";

export const HORIZON_URL = "https://horizon-testnet.stellar.org";
export const server = new Horizon.Server(HORIZON_URL);

export interface Donacion {
  id: string;
  de: string;
  monto: string;
  activo: string;
  programa: string;
  fecha: string;
  txHash: string;
}

/** Crea y fondea una cuenta de prueba con Friendbot (solo testnet). */
export async function cuentaDePrueba(): Promise<Keypair> {
  const kp = Keypair.random();
  const res = await fetch(`https://friendbot.stellar.org/?addr=${kp.publicKey()}`);
  if (!res.ok) throw new Error(`Friendbot falló: ${res.status}`);
  return kp;
}

/** Envía una donación en XLM a la fundación. El memo lleva el programa (máx. 28 bytes). */
export async function donar(
  donante: Keypair,
  fundacion: string,
  monto: string,
  programa: string,
): Promise<string> {
  const cuenta = await server.loadAccount(donante.publicKey());
  const tx = new TransactionBuilder(cuenta, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.payment({ destination: fundacion, asset: Asset.native(), amount: monto }),
    )
    .addMemo(Memo.text(programa.slice(0, 28)))
    .setTimeout(60)
    .build();
  tx.sign(donante);
  const res = await server.submitTransaction(tx);
  return res.hash;
}

/** Lista los pagos recibidos por la fundación, con el programa leído del memo. */
export async function listarDonaciones(fundacion: string, limite = 50): Promise<Donacion[]> {
  const pagos = await server
    .payments()
    .forAccount(fundacion)
    .order("desc")
    .limit(limite)
    .join("transactions")
    .call();

  return pagos.records
    .filter((p: any) => p.type === "payment" && p.to === fundacion)
    .map((p: any) => ({
      id: p.id,
      de: p.from,
      monto: p.amount,
      activo: p.asset_type === "native" ? "XLM" : p.asset_code,
      programa: p.transaction_attr?.memo ?? "(sin programa)",
      fecha: p.created_at,
      txHash: p.transaction_hash,
    }));
}

/** Totales por programa, para el tablero público. */
export function totalesPorPrograma(donaciones: Donacion[]): Record<string, number> {
  return donaciones.reduce<Record<string, number>>((acc, d) => {
    acc[d.programa] = (acc[d.programa] ?? 0) + Number(d.monto);
    return acc;
  }, {});
}
