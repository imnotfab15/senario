// Revisa una letra cuadro a cuadro y avisa cuando sale bien. Lo usan Practicar, Deletrear y Reto.
import { verificar, recorrido, MOVIMIENTO } from "./verificar.js?v=3";

const MANTENER_MS = 800; // tiempo que la letra debe sostenerse para aprobarla
const VENTANA_MS = 700; // tiempo que se observa antes de elegir la corrección más repetida
const ATASCO_MS = 2000; // una corrección que dura esto cuenta como dificultad para el repaso

export function moda(lista) {
  const n = new Map();
  for (const x of lista) n.set(x, (n.get(x) ?? 0) + 1);
  const [valor, veces] = [...n].sort((a, b) => b[1] - a[1])[0];
  return { valor, veces };
}

export class Revisor {
  // alAprobar(letra, texto) una vez por letra; alAtascar(letra, corrección) una vez por corrección e intento.
  constructor({ aviso, progreso, alAprobar, alAtascar = () => {} }) {
    Object.assign(this, { aviso, progreso, alAprobar, alAtascar });
  }

  fijar(letra) {
    this.letra = letra;
    this.aprobada = false;
    this.atascos = new Set();
    this.limpiar();
  }

  limpiar() {
    this.desde = null;
    this.recientes = [];
    this.trazo = [];
    this.atasco = null;
    if (!this.aprobada) this.progreso(0);
  }

  // Devuelve el dedo que hay que resaltar en el dibujo de la mano, o null.
  ver(r, ahora) {
    const { letra } = this;
    const puntos = r.worldLandmarks[0];
    if (!puntos) {
      this.limpiar();
      if (!this.aprobada) this.aviso("No veo tu mano. Acércala y busca buena luz.");
      return null;
    }
    const res = verificar(letra, puntos);
    // El pulgar tapado no se ve bien: en esas letras no se aprueba ni se corrige.
    if (letra.pulgar_oculto) {
      res.errores = res.errores.filter((e) => e.dedo !== "pulgar");
      res.correcta = res.errores.length === 0;
    }
    if (!this.aprobada) {
      if (letra.movimiento) this.conMovimiento(res, r.landmarks[0], ahora);
      else this.quieta(res, ahora);
    }
    return res.errores[0]?.dedo ?? null;
  }

  quieta(res, ahora) {
    if (!res.correcta) {
      this.desde = null;
      this.progreso(0);
      return this.corregir(res, ahora);
    }
    this.desde ??= ahora;
    this.recientes = [];
    this.atasco = null;
    this.progreso(Math.min(1, (ahora - this.desde) / MANTENER_MS));
    if (ahora - this.desde >= MANTENER_MS) this.aprobar("Los dedos parecen bien.");
    else this.aviso("Así. Mantén la posición…", "bien");
  }

  // Letras con movimiento: se aprueban cuando, en la última ventana, la forma fue
  // correcta en buena parte de los cuadros y la mano recorrió lo suficiente.
  conMovimiento(res, imagen, ahora) {
    const { movimiento } = this.letra;
    this.trazo = this.trazo.filter((c) => ahora - c.t < MOVIMIENTO.ventanaMs).concat({ t: ahora, imagen, ok: res.correcta });
    const bien = this.trazo.filter((c) => c.ok);
    const forma = bien.length / this.trazo.length;
    const largo = recorrido(bien, movimiento.punto);
    const lleno = ahora - this.trazo[0].t > MOVIMIENTO.ventanaMs * 0.6;
    this.progreso(forma >= MOVIMIENTO.formaMin ? Math.min(1, largo / movimiento.minimo) : 0);
    if (lleno && forma >= MOVIMIENTO.formaMin && largo >= movimiento.minimo) {
      this.progreso(1);
      return this.aprobar("La forma y el movimiento parecen bien.");
    }
    if (!res.correcta) return this.corregir(res, ahora);
    this.recientes = [];
    this.atasco = null;
    this.aviso(`Bien la forma. ${movimiento.texto}`, "bien");
  }

  aprobar(sinPulgar) {
    this.aprobada = true;
    const { letra } = this;
    if (letra.pulgar_oculto) this.aviso(`${sinPulgar} No puedo ver el pulgar: compáralo con la foto.`);
    else this.aviso(`¡Bien! Cumple lo que reviso de la ${letra.letra}.`, "bien");
    this.alAprobar(letra);
  }

  corregir(res, ahora) {
    this.recientes = this.recientes.filter((x) => ahora - x.t < VENTANA_MS * 1.5).concat({ t: ahora, texto: res.errores[0].texto });
    if (ahora - this.recientes[0].t < VENTANA_MS) return;
    const m = moda(this.recientes.map((x) => x.texto));
    if (m.veces < this.recientes.length / 2) return;
    this.aviso(m.valor, "corregir");
    if (this.atasco?.texto !== m.valor) this.atasco = { texto: m.valor, t: ahora };
    else if (ahora - this.atasco.t > ATASCO_MS && !this.atascos.has(m.valor)) {
      this.atascos.add(m.valor);
      this.alAtascar(this.letra, m.valor);
    }
  }
}
