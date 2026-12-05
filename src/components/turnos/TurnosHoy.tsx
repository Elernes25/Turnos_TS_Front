import { useState } from 'react';
import { Button, Card } from 'react-bootstrap';
import type { ITurno } from '../../types/Turno.type';
import styles from './listadoTurnos.module.scss';
import ModalCancelarTurno from './ModalCancelarTurno';
import TablaTurnos from './components/TablaTurnos';

interface TurnosHoyProps {
  turnos: ITurno[];
  isLoading: boolean;
  onAtender: (idTurno: string) => Promise<void>;
  onTurnoCancelado: (idTurno: string) => void;
}

const TurnosHoy = ({ turnos, isLoading, onAtender, onTurnoCancelado }: TurnosHoyProps) => {
  const [turnoACancelar, setTurnoACancelar] = useState<ITurno | null>(null);
  const [turnoLlamando, setTurnoLlamando] = useState<string | null>(null);
  const inicioHoy = new Date();
  inicioHoy.setHours(0, 0, 0, 0);
  const inicioManana = new Date(inicioHoy);
  inicioManana.setDate(inicioManana.getDate() + 1);

  const turnosDeHoy = [...turnos]
    .filter((turno) => {
      const fecha = new Date(turno.fechaTurno);
      return fecha >= inicioHoy && fecha < inicioManana;
    })
    .sort((a, b) => new Date(a.fechaTurno).getTime() - new Date(b.fechaTurno).getTime());

  const llamarTurno = async (idTurno: string): Promise<void> => {
    setTurnoLlamando(idTurno);
    try {
      await onAtender(idTurno);
    } finally {
      setTurnoLlamando(null);
    }
  };

  return (
    <Card className="border-1 shadow-sm">
      <Card.Header className="bg-white fw-semibold">Turnos de hoy</Card.Header>
      <Card.Body className="pt-1">
        <TablaTurnos
          turnos={turnosDeHoy}
          isLoading={isLoading}
          mensajeVacio="No hay turnos para hoy."
          etiquetaCarga="Cargando turnos de hoy"
          loadingClassName="py-4"
          mostrarSoloHora
          className={styles.tablaTurnosHoy}
          renderAcciones={(turno) => {
            const pendiente = turno.estado === 'pendiente';
            const estaLlamando = turnoLlamando === turno.id;

            return (
              <>
                <Button
                  size="sm"
                  disabled={!pendiente || estaLlamando}
                  onClick={() => void llamarTurno(turno.id)}
                >
                  {estaLlamando ? 'Llamando...' : 'Llamar'}
                </Button>
                <Button
                  size="sm"
                  variant="outline-danger"
                  disabled={!pendiente}
                  onClick={() => setTurnoACancelar(turno)}
                >
                  Cancelar
                </Button>
              </>
            );
          }}
        />
      </Card.Body>

      <ModalCancelarTurno
        turno={turnoACancelar}
        onClose={() => setTurnoACancelar(null)}
        onTurnoCancelado={onTurnoCancelado}
      />
    </Card>
  );
};

export default TurnosHoy;
