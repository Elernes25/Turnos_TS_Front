import { useState } from 'react';
import { Button } from 'react-bootstrap';
import { useFetch } from '../../hooks/useFetch';
import type { ITurno } from '../../types/Turno.type';
import styles from '../turnos/listadoTurnos.module.scss';
import ModalCancelarTurno from './ModalCancelarTurno';
import TablaTurnos from './components/TablaTurnos';

const TurnosFuturos = () => {
  const { data: turnos, setData: setTurnos, isLoading } = useFetch<ITurno[]>('/turnos');
  const [turnoACancelar, setTurnoACancelar] = useState<ITurno | null>(null);

  const inicioManana = new Date();
  inicioManana.setHours(0, 0, 0, 0);
  inicioManana.setDate(inicioManana.getDate() + 1);

  const turnosFuturos = [...(turnos ?? [])]
    .filter((turno) => {
      const fechaTurno = new Date(turno.fechaTurno);
      return !Number.isNaN(fechaTurno.getTime()) && fechaTurno >= inicioManana;
    })
    .sort((a, b) => new Date(a.fechaTurno).getTime() - new Date(b.fechaTurno).getTime());

  return (
    <div className={styles.contenedor}>
      <div className={styles.encabezado}>
        <h1>Turnos futuros</h1>
        <p>Consultá y gestioná los turnos a partir de mañana.</p>
      </div>

      <TablaTurnos
        turnos={turnosFuturos}
        isLoading={isLoading}
        mensajeVacio="No hay turnos futuros."
        etiquetaCarga="Cargando turnos futuros"
        renderAcciones={(turno) => {
          const pendiente = turno.estado === 'pendiente';

          return (
            <Button
              size="sm"
              variant="outline-danger"
              disabled={!pendiente}
              onClick={() => setTurnoACancelar(turno)}
            >
              Cancelar
            </Button>
          );
        }}
      />

      <ModalCancelarTurno
        turno={turnoACancelar}
        onClose={() => setTurnoACancelar(null)}
        onTurnoCancelado={(idTurno) => {
          setTurnos((actuales) => (actuales ?? []).map((turno) =>
            turno.id === idTurno ? { ...turno, estado: 'cancelado' } : turno,
          ));
        }}
      />
    </div>
  );
};

export default TurnosFuturos;
